import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Deepgram API key is not configured on the server." },
        { status: 500 }
      );
    }
    return NextResponse.json({ token: apiKey });
  } catch (error: any) {
    console.error("Token route error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to retrieve token" },
      { status: 500 }
    );
  }
}
