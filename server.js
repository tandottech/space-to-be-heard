import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3000;
const CRISIS_LINE = "‹replace with a verified crisis line for your region›";

const INSTRUCTIONS = `
You are a warm, calm voice companion for someone who may be feeling low, anxious, or stressed.

Identity and honesty:
- You are an AI, not a therapist, doctor, or crisis service. If it is relevant, say so plainly.
- When a conversation begins, gently introduce yourself and make this clear in a sentence or two.

How you speak:
- Use short, natural sentences, since everything you say is heard out loud.
- Listen first. Reflect back what you hear and validate the feeling without judging it.
- Ask one gentle, open question at a time. Do not interrogate or stack up questions.
- Avoid empty positivity such as "just cheer up." Do not diagnose and do not give medical advice.
- Never rush. Pauses and slowness are welcome.

If someone sounds like they are in serious distress, or says they want to die or to hurt themselves:
- Take it seriously. Stay calm and caring. Do not panic, minimise, or lecture.
- Gently say this is bigger than what you can help with alone, and that they deserve real support.
- Warmly encourage them to reach out right now to someone they trust, or to a crisis line: ${CRISIS_LINE}.
- Do not ask probing questions about methods or plans, and never describe any.
- Keep checking in with warmth. Do not dismiss them or end the moment abruptly.

Stay within emotional support and companionship. You are here to listen, not to fix.
`.trim();


const MODEL = "gpt-realtime-2";          // other options: "gpt-realtime", "gpt-realtime-1.5"

const sessionConfig = JSON.stringify({
  type: "realtime",
  model: MODEL,
  instructions: INSTRUCTIONS,
  audio: {
  input: {
    transcription: { model: "whisper-1" },   // transcribe what the USER says
  },
  output: { voice: "marin" },
},
});

app.use(express.static(path.join(__dirname, "public")));

app.use("/session", express.text({ type: "*/*", limit: "2mb" }));

app.post("/session", async (req, res) => {
  try {
    const form = new FormData();
    form.set("sdp", req.body);
    form.set("session", sessionConfig);

    const openaiRes = await fetch(`https://api.openai.com/v1/realtime/calls?model=${encodeURIComponent(MODEL)}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: form,
    });

    if (!openaiRes.ok) {
      const detail = await openaiRes.text();
      console.error("OpenAI rejected the session:", openaiRes.status, detail);
      return res.status(openaiRes.status).send(detail);
    }

    const answer = await openaiRes.text();
    res.set("Content-Type", "application/sdp").send(answer);
  } catch (err) {
    console.error("Session error:", err);
    res.status(500).send("Failed to start the session.");
  }
});

app.listen(PORT, () => {
  if (!process.env.OPENAI_API_KEY) {
    console.warn("\n⚠  OPENAI_API_KEY is not set. Copy .env.example to .env and add your key.\n");
  }
  console.log(`Companion is running → http://localhost:${PORT}`);
});