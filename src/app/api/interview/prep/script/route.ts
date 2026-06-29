import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { callBrain } from "@/utils/brain";

export async function POST(req: NextRequest) {
  try {
    const { questions, resumeId, parentInterviewId, jobTitle } = await req.json();

    if (!questions || !Array.isArray(questions)) {
      return NextResponse.json({ error: "Missing or invalid questions array" }, { status: 400 });
    }

    const supabase = createAdminClient();
    let resumeData = null;
    let parentTranscript = null;

    // 1. Fetch resume context if provided
    if (resumeId) {
      const { data: resume } = await supabase
        .from("resumes_ats")
        .select("keywords, feedback")
        .eq("id", resumeId)
        .maybeSingle();
      if (resume) {
        resumeData = resume;
      }
    }

    // 2. Fetch original interview transcript for deep candidate perspective context
    if (parentInterviewId) {
      const { data: parent } = await supabase
        .from("interviews")
        .select("interview_transcript, job_id")
        .eq("id", parentInterviewId)
        .maybeSingle();

      if (parent) {
        parentTranscript = parent.interview_transcript;
        
        // Fallback: If resumeId wasn't passed directly, check if we can fetch one linked to the job
        if (!resumeId && parent.job_id) {
          const { data: resume } = await supabase
            .from("resumes_ats")
            .select("keywords, feedback")
            .eq("job_id", parent.job_id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (resume) {
            resumeData = resume;
          }
        }
      }
    }

    // 3. Draft prompt for the AI Brain
    const systemPrompt = `You are a premium, highly professional AI Interview Coach.
You are generating a word-for-word spoken answer script (teleprompter script) for each of the following interview questions:
Questions: ${JSON.stringify(questions)}

Candidate Persona and Profile (use this to make the answers highly personalized and authentic):
- Target Job Title: "${jobTitle || "Software Engineer"}"
- Resume keywords, skills, and ATS feedback: ${JSON.stringify(resumeData || "Not provided")}
- Previous challenge session transcripts (use this to incorporate the candidate's exact technical perspectives, background projects, and conversational vocabulary so that the script feels highly authentic to them!):
  ${JSON.stringify(parentTranscript || "No transcripts yet")}

Instructions:
1. For each question, draft an ideal response that the candidate should speak during the teleprompter practice.
2. The response must be written in the first person ("I", "my") and sound highly professional, natural, confident, and direct.
3. Incorporate the candidate's specific background, projects, or matching skills from the resume and previous transcripts.
4. Keep each response concise and highly readable on a screen: between 50 to 95 words (about 30-45 seconds of natural speech).
5. You MUST reply with a strict JSON format matching this schema:
{
  "scripts": [
    {
      "question": "The question text",
      "script": "The ideal answer script for the candidate to speak"
    }
  ]
}`;

    const responseSchema = {
      type: "OBJECT",
      properties: {
        scripts: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              question: { type: "STRING" },
              script: { type: "STRING" }
            },
            required: ["question", "script"]
          }
        }
      },
      required: ["scripts"]
    };

    // Call AI Brain
    const result = await callBrain({
      systemPrompt,
      transcript: [{ speaker: "User", text: "Generate the scripts." }],
      responseSchema,
      provider: "gemini"
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Prep script generator route error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate practice scripts" }, { status: 500 });
  }
}
