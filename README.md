# A space to be heard

A real-time **voice companion** that listens and reflects. It is **not a therapist, doctor, or crisis service** — just a calm space to talk out loud. Built on the OpenAI Realtime API over WebRTC, with a small Express server that brokers the session so your API key never reaches the browser.

> ⚠️ This is an emotional-support companion, not a substitute for professional help. The UI surfaces a crisis-line panel; set a verified line for your region before sharing it with anyone.

## How it works

```
Browser (WebRTC mic + audio)  ──SDP offer──►  Express /session  ──►  OpenAI Realtime API
        ◄───────────────── SDP answer ─────────────────────────────────────┘
```

The browser captures the mic and creates a WebRTC offer. The server attaches the session config (model, voice, instructions) and forwards the offer to OpenAI using your secret key, then returns the answer. Audio and live transcripts then flow directly between the browser and OpenAI.

## Run it locally

```bash
npm install
cp .env.example .env       # then paste your OpenAI API key into .env
npm start
```

Open **http://localhost:3000**, press **Begin**, and allow microphone access. The mic requires `localhost` or HTTPS.

## Configuration

- **API key** — set `OPENAI_API_KEY` in `.env` (never committed).
- **Model / voice / instructions** — edit the top of [`server.js`](server.js).
- **Crisis line** — replace the `CRISIS_LINE` placeholder in [`server.js`](server.js) and the panel text in [`public/index.html`](public/index.html) with a verified line for your region.

## Tech

- Node.js + Express (static hosting + a single `/session` broker endpoint)
- OpenAI Realtime API (`gpt-realtime-2`) over WebRTC
- Vanilla HTML/CSS/JS front-end — no build step
