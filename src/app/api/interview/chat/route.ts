import { NextRequest, NextResponse } from "next/server";
import { generateChatResponse } from "@/utils/ai";

export async function POST(req: NextRequest) {
  try {
    const { transcript, interviewType, jobTitle, difficulty, currentQuestionIndex, aiProvider } = await req.json();

    const response = await generateChatResponse({
      transcript,
      interviewType,
      jobTitle,
      difficulty,
      currentQuestionIndex,
      provider: aiProvider
    });

    return NextResponse.json(response);
  } catch (error: any) {
    console.error("Chat route handler exception:", error);
    return NextResponse.json({ error: error.message || "Failed to process chat conversation" }, { status: 500 });
  }
}
