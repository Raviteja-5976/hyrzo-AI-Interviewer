import { NextRequest, NextResponse } from "next/server";
import { generateChallenge } from "@/utils/ai";

export async function POST(req: NextRequest) {
  try {
    const { role, difficulty, type, companyName } = await req.json();

    if (!role || !difficulty || !type) {
      return NextResponse.json(
        { error: "Missing required fields: role, difficulty, or type" },
        { status: 400 }
      );
    }

    const response = await generateChallenge({
      role,
      difficulty,
      type,
      companyName
    });

    return NextResponse.json(response);
  } catch (error: any) {
    console.error("Challenge API Endpoint Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate challenge" },
      { status: 500 }
    );
  }
}
