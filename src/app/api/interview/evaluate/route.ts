import { NextRequest, NextResponse } from "next/server";
import { generateEvaluationResponse } from "@/utils/ai";

export async function POST(req: NextRequest) {
  try {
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
      aiProvider,
      companyName
    } = await req.json();

    const response = await generateEvaluationResponse({
      transcript,
      interviewType,
      jobTitle,
      difficulty,
      vocalDurationSeconds,
      calculatedWpm,
      fillerWordDensity,
      awkwardPausesCount,
      averageEnunciationConfidence,
      provider: aiProvider,
      companyName
    });

    return NextResponse.json(response);
  } catch (error: any) {
    console.error("Evaluate route handler exception:", error);
    return NextResponse.json({ error: error.message || "Failed to process evaluation" }, { status: 500 });
  }
}
