import { SpeechBlock } from "./ai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";
import Groq from "groq-sdk";

/**
 * Extracts and cleans JSON from AI model response string
 */
function parseCleanJson(rawText: string | null): any {
  if (!rawText) throw new Error("Received empty response from AI Model");

  let cleaned = rawText.trim();
  
  // Strip Markdown JSON codeblocks if present
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```[a-zA-Z]*\n/, "").replace(/\n```$/, "").trim();
  }

  // Handle potential trailing backticks or formatting
  return JSON.parse(cleaned);
}

/**
 * Normalizes speech blocks into strictly alternating parts for Gemini content API
 */
function prepareGeminiTranscript(transcript: SpeechBlock[]) {
  const rawContents: { role: "user" | "model"; text: string }[] = [];

  if (!transcript || transcript.length === 0) {
    rawContents.push({
      role: "user",
      text: "Start the interview. Please welcome me, introduce yourself as the AI interviewer, and ask the first question."
    });
  } else {
    transcript.forEach((block) => {
      const role = block.speaker === "AI" ? "model" : "user";
      rawContents.push({
        role: role,
        text: block.text || ""
      });
    });
  }

  // Merge consecutive messages with the same role to enforce strict alternation
  const contents: any[] = [];
  rawContents.forEach((msg) => {
    if (contents.length > 0 && contents[contents.length - 1].role === msg.role) {
      contents[contents.length - 1].parts[0].text += "\n\n" + msg.text;
    } else {
      contents.push({
        role: msg.role,
        parts: [{ text: msg.text }]
      });
    }
  });

  // Enforce sequence starts with 'user'
  if (contents.length > 0 && contents[0].role === "model") {
    contents.unshift({
      role: "user",
      parts: [{ text: "Start the interview." }]
    });
  }

  // Enforce sequence ends with 'user' to allow model generation
  if (contents.length > 0 && contents[contents.length - 1].role === "model") {
    contents.push({
      role: "user",
      parts: [{ text: "Continue the interview. Generate the next interviewer response following all instructions." }]
    });
  }

  return contents;
}

export interface BrainParams {
  systemPrompt: string;
  transcript: SpeechBlock[];
  responseSchema?: any; // Used by Gemini for strict JSON output structure
  provider?: "gemini" | "grok" | "groq" | "openai";
}

/**
 * Call the active AI Brain SDK based on Boolean flags in the environment file
 */
export async function callBrain(params: BrainParams): Promise<any> {
  const { systemPrompt, transcript, responseSchema, provider: providerOverride } = params;

  // Determine active provider based on environment Boolean flags
  let provider: "gemini" | "grok" | "groq" | "openai" = "gemini";
  if (providerOverride) {
    provider = providerOverride;
  } else if (process.env.USE_OPENAI === "true") {
    provider = "openai";
  } else if (process.env.USE_GROK === "true") {
    provider = "grok";
  } else if (process.env.USE_GROQ === "true") {
    provider = "groq";
  }

  console.log(`[AI Brain Router] Active SDK brain provider: ${provider.toUpperCase()}`);

  // 1. EXECUTE GOOGLE GEMINI SDK
  if (provider === "gemini") {
    const apiKey = process.env.GEMINI_API_KEY;
    const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    if (!apiKey) {
      throw new Error("Missing GEMINI_API_KEY in environment variables");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const formattedContents = prepareGeminiTranscript(transcript);

    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: systemPrompt,
    });

    const config: any = {
      responseMimeType: "application/json",
    };

    if (responseSchema) {
      config.responseSchema = responseSchema;
    }

    const result = await model.generateContent({
      contents: formattedContents,
      generationConfig: config
    });

    const response = await result.response;
    const rawText = response.text();
    return parseCleanJson(rawText);
  }

  // Formatting transcript for OpenAI-compatible SDKs (OpenAI / Grok / Groq)
  const formattedGemini = prepareGeminiTranscript(transcript);
  const openAIMessages = [
    { role: "system", content: systemPrompt },
    ...formattedGemini.map((c) => ({
      role: c.role === "model" ? "assistant" : "user",
      content: c.parts[0].text
    }))
  ];

  // 2. EXECUTE STANDARD OPENAI SDK
  if (provider === "openai") {
    const apiKey = process.env.OPENAI_API_KEY;
    const modelName = process.env.OPENAI_MODEL || "gpt-4o-mini";

    if (!apiKey) {
      throw new Error("Missing OPENAI_API_KEY in environment variables for OpenAI");
    }

    const openai = new OpenAI({
      apiKey: apiKey,
    });

    const completion = await openai.chat.completions.create({
      model: modelName,
      messages: openAIMessages as any,
      response_format: { type: "json_object" }
    });

    const rawText = completion.choices[0]?.message?.content;
    return parseCleanJson(rawText);
  }

  // 3. EXECUTE X.AI GROK SDK (Via openai SDK client with custom baseURL)
  if (provider === "grok") {
    const apiKey = process.env.XAI_API_KEY;
    const modelName = process.env.XAI_MODEL || "grok-2-1212";

    if (!apiKey) {
      throw new Error("Missing XAI_API_KEY in environment variables for Grok");
    }

    const openai = new OpenAI({
      apiKey: apiKey,
      baseURL: "https://api.x.ai/v1",
    });

    const completion = await openai.chat.completions.create({
      model: modelName,
      messages: openAIMessages as any,
      response_format: { type: "json_object" }
    });

    const rawText = completion.choices[0]?.message?.content;
    return parseCleanJson(rawText);
  }

  // 4. EXECUTE GROQ SDK
  if (provider === "groq") {
    const apiKey = process.env.GROQ_API_KEY;
    const modelName = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

    if (!apiKey) {
      throw new Error("Missing GROQ_API_KEY in environment variables for Groq");
    }

    const groq = new Groq({ apiKey });

    const completion = await groq.chat.completions.create({
      model: modelName,
      messages: openAIMessages as any,
      response_format: { type: "json_object" }
    });

    const rawText = completion.choices[0]?.message?.content;
    return parseCleanJson(rawText);
  }

  throw new Error(`Invalid provider: ${provider}`);
}
