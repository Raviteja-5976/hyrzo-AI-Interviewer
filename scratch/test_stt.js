const { exec } = require('child_process');

async function testDeepgram() {
  const apiKey = "178c90d0e65978e25e74245bc19e5491f02af3fb";
  const url = "https://api.deepgram.com/v1/listen?model=nova-2";
  
  // A tiny valid 1-second silent WAV file (44 bytes header)
  const silentWav = Buffer.from([
    0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45, 0x66, 0x6d, 0x74, 0x20,
    0x10, 0x00, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x80, 0x3e, 0x00, 0x00, 0x00, 0x7d, 0x00, 0x00,
    0x02, 0x00, 0x10, 0x00, 0x64, 0x61, 0x74, 0x61, 0x00, 0x00, 0x00, 0x00
  ]);

  console.log("Sending request to Deepgram...");
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Token ${apiKey}`,
        "Content-Type": "audio/wav",
      },
      body: silentWav
    });

    console.log("Response status:", res.status);
    console.log("Response headers:", Object.fromEntries(res.headers.entries()));
    const text = await res.text();
    console.log("Response body:", text);
  } catch (err) {
    console.error("Fetch failed:", err);
  }
}

testDeepgram();
