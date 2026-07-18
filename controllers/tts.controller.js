import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

export const convertTextToSpeech = async (req, res) => {
  try {
    const { text, gender = "female" } = req.body;

    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }

    const tts = new MsEdgeTTS();

    // Select ultra-realistic AI Neural voices
    const voiceName = gender === "male" 
      ? "en-US-GuyNeural" 
      : "en-US-AriaNeural";

    await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

    // ✅ CRITICAL FIX: Destructure { audioStream } from the returned object
    // Using await + fallback handles all version variations of msedge-tts
    const result = await tts.toStream(text);
    const audioStream = result.audioStream || result;
    
    res.setHeader("Content-Type", "audio/mpeg");
    
    // Prevent server crashes if the stream gets interrupted
    audioStream.on("error", (err) => {
      console.error("Audio Stream Error:", err);
      if (!res.headersSent) {
        res.status(500).json({ error: "Stream error occurred" });
      }
    });

    audioStream.pipe(res);

  } catch (error) {
    console.error("MS Edge TTS Error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to generate speech audio" });
    }
  }
};