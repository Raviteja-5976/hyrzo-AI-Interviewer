import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing DEEPGRAM_API_KEY in environment variables" }, { status: 500 });
    }

    const formData = await req.formData();
    const audioFile = formData.get("audio") as File;
    if (!audioFile) {
      console.error("[STT] No audio file found in request formData.");
      return NextResponse.json({ error: "No audio file provided in request" }, { status: 400 });
    }

    console.log(`[STT] Received audio file: name=${audioFile.name}, size=${audioFile.size} bytes, type=${audioFile.type}`);

    if (audioFile.size === 0) {
      console.warn("[STT] Received empty audio file (0 bytes). Skipping Deepgram call.");
      return NextResponse.json({ transcript: "", words: [] });
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Deepgram works best with clean mime types (e.g. "audio/webm" rather than "audio/webm;codecs=opus")
    let contentType = audioFile.type || "audio/webm";
    if (contentType.includes(";")) {
      contentType = contentType.split(";")[0].trim();
    }
    console.log(`[STT] Forwarding to Deepgram with Content-Type: ${contentType}`);

    const sttModel = process.env.DEEPGRAM_STT_MODEL || "nova-2";
    const deepgramUrl = `https://api.deepgram.com/v1/listen?model=${sttModel}&smart_format=true&filler_words=true`;

    const dgResponse = await fetch(deepgramUrl, {
      method: "POST",
      headers: {
        "Authorization": `Token ${apiKey}`,
        "Content-Type": contentType,
      },
      body: buffer,
    });

    if (!dgResponse.ok) {
      const errText = await dgResponse.text();
      console.error(`[STT] Deepgram API error response (Status ${dgResponse.status}):`, errText);
      return NextResponse.json({ error: "Deepgram API transcription failed", details: errText }, { status: dgResponse.status });
    }

    const data = await dgResponse.json();
    const alternative = data.results?.channels?.[0]?.alternatives?.[0];
    const transcript = alternative?.transcript || "";
    const words = alternative?.words || [];

    return NextResponse.json({ transcript, words });
  } catch (error: any) {
    console.error("STT route handler exception:", error);
    return NextResponse.json({ error: error.message || "Failed to process STT" }, { status: 500 });
  }
}
