import { callBrain } from "./brain";

export interface SpeechBlock {
  speaker: "AI" | "User" | "System";
  text: string;
}

export interface ChatParams {
  transcript: SpeechBlock[];
  interviewType: string;
  jobTitle: string;
  difficulty: string;
  currentQuestionIndex: number;
  provider?: "gemini" | "grok" | "groq";
  companyName?: string;
}

export interface ChatResponse {
  responseType: "SPEAK_QUESTION" | "TRIGGER_CODING_CHALLENGE" | "TRIGGER_TEXT_DESIGN_CHALLENGE" | "COMPLETE_INTERVIEW";
  textToSpeak: string;
  workspaceChallenge?: {
    title: string;
    prompt: string;
    boilerplate: string;
    programming_language: string;
    test_cases?: Array<{
      input: string;
      expected: string;
      status: string;
    }>;
  };
}

export interface EvalParams {
  transcript: SpeechBlock[];
  interviewType: string;
  jobTitle: string;
  difficulty: string;
  vocalDurationSeconds: number;
  calculatedWpm: number;
  fillerWordDensity: number;
  awkwardPausesCount: number;
  averageEnunciationConfidence: number;
  provider?: "gemini" | "grok" | "groq";
  companyName?: string;
}

export interface EvalResponse {
  total_score: number;
  fluency_score: number;
  accuracy_score: number;
  confidence_score: number;
  coding_score: number;
  text_score: number;
  ai_feedback: {
    strengths: string[];
    weaknesses: string[];
    summary: string;
  };
}

/**
 * 1. GENERATE CHAT DIALOGUE RESPONSE
 */
export async function generateChatResponse(params: ChatParams): Promise<ChatResponse> {
  const { transcript, interviewType, jobTitle, difficulty, currentQuestionIndex, provider, companyName } = params;

  const systemPrompt = `You are a premium, highly professional AI interviewer conducting a ${interviewType} session for the job role "${jobTitle}" at ${companyName || "the hiring company"}.
Difficulty Mode: ${difficulty}.
Your goal is to conduct a highly realistic, interactive verbal interview.

Rules:
1. Conduct the interview sequentially in about 5-6 exchanges of questions and answers.
2. Maintain a professional, encouraging, yet rigorous tone. Ask clear, targeted questions.
3. React directly, briefly, and intelligently to the candidate's last answer, then ask a natural follow-up or introduce the next theme.
4. **Hands-on Challenges (Middle of Technical Interviews):**
   - If the interview type is "TECHNICAL" and we are at turn #${currentQuestionIndex} (around index 2 or 3 of the dialogue), you should trigger a hands-on coding or text architecture challenge!
   - If you trigger a coding challenge, set "responseType" to "TRIGGER_CODING_CHALLENGE", write a robust programming task tailored to the role, complete with clear prompt, language, initial boilerplate code, and test cases (as JSON).
   - If you trigger an architecture design challenge, set "responseType" to "TRIGGER_TEXT_DESIGN_CHALLENGE", design a detailed high-concurrency or system scaling architecture prompt.
   - If you are NOT triggering a challenge, set "responseType" to "SPEAK_QUESTION" and put the verbal question in "textToSpeak". Do not populate "workspaceChallenge" in this case.
5. **Evaluating Coding/Design Submissions:**
   - If the previous dialogue entry contains a committed solution (marked as "[COMMITTED SOLUTION]"), verbally acknowledge it, provide brief professional feedback (1-2 sentences), and resume the verbal dialogue.
6. **Wrapping Up:**
   - After 5 or 6 verbal questions and/or workspace tasks, conclude the interview by stating you have enough information, thank them for their time, and set "responseType" to "COMPLETE_INTERVIEW".

You MUST reply with a strict JSON format matching this schema:
{
  "responseType": "SPEAK_QUESTION" | "TRIGGER_CODING_CHALLENGE" | "TRIGGER_TEXT_DESIGN_CHALLENGE" | "COMPLETE_INTERVIEW",
  "textToSpeak": "Verbal question or statement for the interviewer to speak.",
  "workspaceChallenge": {
    "title": "Challenge Name",
    "prompt": "Detailed prompt describing the task, inputs, outputs, and constraints.",
    "boilerplate": "Initial template boilerplate code/text for the candidate to fill in.",
    "programming_language": "javascript" | "python" | "text",
    "test_cases": [
      { "input": "Case parameters", "expected": "Expected output/result", "status": "pending" }
    ]
  }
}`;

  const responseSchema = {
    type: "OBJECT",
    properties: {
      responseType: {
        type: "STRING",
        enum: ["SPEAK_QUESTION", "TRIGGER_CODING_CHALLENGE", "TRIGGER_TEXT_DESIGN_CHALLENGE", "COMPLETE_INTERVIEW"]
      },
      textToSpeak: { type: "STRING" },
      workspaceChallenge: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          prompt: { type: "STRING" },
          boilerplate: { type: "STRING" },
          programming_language: { type: "STRING" },
          test_cases: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                input: { type: "STRING" },
                expected: { type: "STRING" },
                status: { type: "STRING" }
              },
              required: ["input", "expected", "status"]
            }
          }
        },
        required: ["title", "prompt", "boilerplate", "programming_language"]
      }
    },
    required: ["responseType", "textToSpeak"]
  };

  return await callBrain({
    systemPrompt,
    transcript,
    responseSchema
  });
}

/**
 * 2. GENERATE COMPREHENSIVE INTERVIEW EVALUATION
 */
export async function generateEvaluationResponse(params: EvalParams): Promise<EvalResponse> {
  const {
    transcript,
    interviewType,
    jobTitle,
    difficulty,
    vocalDurationSeconds,
    calculatedWpm,
    fillerWordDensity,
    awkwardPausesCount,
    averageEnunciationConfidence,
    provider,
    companyName
  } = params;

  const systemPrompt = `You are a Senior Technical Recruiter and ATS Auditor at ${companyName || "the hiring company"}. 
Analyze the full transcript of this ${interviewType} interview for the job role "${jobTitle}" at difficulty tier "${difficulty}". 
Provide a comprehensive evaluation of the candidate.

Conversation History & Audio telemetry:
- Transcript: ${JSON.stringify(transcript)}
- Duration: ${vocalDurationSeconds} seconds
- WPM: ${calculatedWpm}
- Filler Word Density: ${fillerWordDensity}%
- Awkward Pauses Count: ${awkwardPausesCount}
- Average Enunciation Confidence: ${averageEnunciationConfidence}

Instructions:
1. Grade the candidate on each of the following dimensions from 0 to 100:
   - "accuracy_score": Understanding of core concepts, clarity in answers, correctness.
   - "fluency_score": Vocal pacing, lack of hesitation. You should align this with WPM (ideal is 120-150 WPM) and awkward pause count.
   - "confidence_score": General conviction, enunciation quality.
   - "coding_score": Quality of their boilerplate implementation (search the transcript for '[COMMITTED SOLUTION - CODING]' block, evaluate the solution's correctness, efficiency, and styling). Give a fair grade (70-98) based on correctness. Set to 0 if there was no coding challenge.
   - "text_score": Quality of system architecture draft (marked '[COMMITTED SOLUTION - TEXT_DESIGN]' block in transcript). Set to 0 if no text design was committed.
2. Calculate the weighted "total_score" out of 100:
   - If technical interview with code/text design task: Fluency (30%), Accuracy (30%), Confidence (15%), Coding/Design (25%).
   - If HR or verbal only interview: Fluency (40%), Accuracy (40%), Confidence (20%).
3. Draft the "ai_feedback" object containing:
   - "strengths": Array of exactly 3 distinct specific, technical/professional strengths observed in their verbal responses or code files.
   - "weaknesses": Array of exactly 2 precise, constructive upgrades or growth points.
   - "summary": A detailed qualitative review (3-4 sentences) evaluating their overall readiness and communication style for this specific role.

You MUST reply with a strict JSON format matching this schema:
{
  "total_score": 85,
  "fluency_score": 80,
  "accuracy_score": 90,
  "confidence_score": 85,
  "coding_score": 95,
  "text_score": 0,
  "ai_feedback": {
    "strengths": [
      "Observed strength 1",
      "Observed strength 2",
      "Observed strength 3"
    ],
    "weaknesses": [
      "Area of upgrade 1",
      "Area of upgrade 2"
    ],
    "summary": "Full overview text summarizing the session."
  }
}`;

  const responseSchema = {
    type: "OBJECT",
    properties: {
      total_score: { type: "INTEGER" },
      fluency_score: { type: "INTEGER" },
      accuracy_score: { type: "INTEGER" },
      confidence_score: { type: "INTEGER" },
      coding_score: { type: "INTEGER" },
      text_score: { type: "INTEGER" },
      ai_feedback: {
        type: "OBJECT",
        properties: {
          strengths: {
            type: "ARRAY",
            items: { type: "STRING" }
          },
          weaknesses: {
            type: "ARRAY",
            items: { type: "STRING" }
          },
          summary: { type: "STRING" }
        },
        required: ["strengths", "weaknesses", "summary"]
      }
    },
    required: ["total_score", "fluency_score", "accuracy_score", "confidence_score", "coding_score", "text_score", "ai_feedback"]
  };

  return await callBrain({
    systemPrompt,
    transcript,
    responseSchema,
    provider
  });
}

export interface ChallengeParams {
  role: string;
  difficulty: string;
  type: "coding" | "design";
  provider?: "gemini" | "grok" | "groq";
  companyName?: string;
}

export interface ChallengeResponse {
  title: string;
  prompt: string;
  boilerplate: string;
  programming_language: string;
  test_cases: Array<{
    input: string;
    expected: string;
    status: string;
  }>;
}

/**
 * 3. GENERATE DYNAMIC WORKSPACE CHALLENGES (CODING OR SYSTEM DESIGN)
 */
export async function generateChallenge(params: ChallengeParams): Promise<ChallengeResponse> {
  const { role, difficulty, type, companyName } = params;

  let systemPrompt = "";
  let responseSchema: any = {};

  if (type === "coding") {
    systemPrompt = `You are a premium algorithm designer at ${companyName || "the hiring company"}. 
Create an interactive, professional hands-on programming challenge tailored to the role of a "${role}" at a "${difficulty}" level.
The programming language must be "javascript" or "python".

You MUST reply with a strict JSON format matching this schema:
{
  "title": "Challenge Name",
  "prompt": "Detailed description of the task, input, output, constraints, and examples.",
  "boilerplate": "Starter code boilerplate that the user will write inside. e.g. function solve(x) { ... }",
  "programming_language": "javascript" | "python",
  "test_cases": [
    { "input": "input representation string", "expected": "expected output string", "status": "pending" },
    { "input": "input representation string", "expected": "expected output string", "status": "pending" }
  ]
}
Design precisely 2 clear, robust test cases. Make the code template extremely clean.`;

    responseSchema = {
      type: "OBJECT",
      properties: {
        title: { type: "STRING" },
        prompt: { type: "STRING" },
        boilerplate: { type: "STRING" },
        programming_language: { type: "STRING", enum: ["javascript", "python"] },
        test_cases: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              input: { type: "STRING" },
              expected: { type: "STRING" },
              status: { type: "STRING" }
            },
            required: ["input", "expected", "status"]
          }
        }
      },
      required: ["title", "prompt", "boilerplate", "programming_language", "test_cases"]
    };
  } else {
    systemPrompt = `You are a premium system architect at ${companyName || "the hiring company"}.
Create a high-level system design/architecture modeling challenge tailored to the role of a "${role}" at a "${difficulty}" level.
The task should focus on database topology, load balancing, caching strategies, and concurrency patterns.

You MUST reply with a strict JSON format matching this schema:
{
  "title": "Design Challenge Name",
  "prompt": "Detailed requirements for system design, load metrics, scaling issues, and constraints.",
  "boilerplate": "# Architecture Draft\\n\\n## 1. Network Layer\\n\\n## 2. Caching layer\\n\\n## 3. Database Layer",
  "programming_language": "text",
  "test_cases": []
}
Set "programming_language" to "text". Keep "test_cases" as an empty array.`;

    responseSchema = {
      type: "OBJECT",
      properties: {
        title: { type: "STRING" },
        prompt: { type: "STRING" },
        boilerplate: { type: "STRING" },
        programming_language: { type: "STRING", enum: ["text"] },
        test_cases: { type: "ARRAY", items: { type: "OBJECT" } }
      },
      required: ["title", "prompt", "boilerplate", "programming_language"]
    };
  }

  return await callBrain({
    systemPrompt,
    transcript: [{ speaker: "User", text: `Generate a premium "${type}" workspace challenge for a "${role}" role with difficulty "${difficulty}".` }],
    responseSchema
  });
}


