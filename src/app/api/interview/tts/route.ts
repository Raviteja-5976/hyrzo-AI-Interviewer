import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing DEEPGRAM_API_KEY in environment variables" }, { status: 500 });
    }

    const { text } = await req.json();
    if (!text) {
      return NextResponse.json({ error: "No text provided in request" }, { status: 400 });
    }

    const ttsModel = process.env.DEEPGRAM_TTS_MODEL || "aura-asteria-en";
    const deepgramUrl = `https://api.deepgram.com/v1/speak?model=${ttsModel}`;

    const dgResponse = await fetch(deepgramUrl, {
      method: "POST",
      headers: {
        "Authorization": `Token ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    if (!dgResponse.ok) {
      const errText = await dgResponse.text();
      console.error("Deepgram TTS API error response:", errText);
      return NextResponse.json({ error: "Deepgram API TTS synthesis failed", details: errText }, { status: dgResponse.status });
    }

    const arrayBuffer = await dgResponse.arrayBuffer();

    return new NextResponse(arrayBuffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": arrayBuffer.byteLength.toString(),
      },
    });
  } catch (error: any) {
    console.error("TTS route handler exception:", error);
    return NextResponse.json({ error: error.message || "Failed to synthesize speech" }, { status: 500 });
  }
}
