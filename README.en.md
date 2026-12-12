# Mugunghwa Ghost (무궁화鬼 피었습니다)

[한국어](README.md) · **English**

**Submitted to Track 2: Go Full Codex: 5 Hour Build at OpenAI Game Builders Seoul 2026.**

Mugunghwa Ghost is a browser-based AR horror game inspired by the Korean playground game `Mugunghwa kkochi pieotseumnida` (Red Light, Green Light). Point your camera at a talisman to reveal the ghost. Guide the exorcist close enough to place a new talisman without being caught moving.

[Play in your browser](https://mugunghwa-ghost-playground.every.chatgpt.site/ar) · [Open the AR marker](https://mugunghwa-ghost-playground.every.chatgpt.site/marker)

## Gameplay preview

![The exorcist approaches the ghost over the talisman before it turns to look](docs/gameplay.gif)

This gameplay clip uses a simulated camera feed to show the talisman tracking. To play, open the [AR marker](https://mugunghwa-ghost-playground.every.chatgpt.site/marker) on another screen or print it, then point your camera at it.

## How to play

1. Open the AR marker on another device or print it. On your playing device, open the game, select `귀신 깨우기` (Wake the ghost), and allow camera access.
2. Point the camera at the talisman and line it up inside the guide box.
3. Press and hold while the ghost has its back turned. Release as soon as it starts to shake. If it catches you moving, the run ends.

The game interface is in Korean. The public version runs without an API key or microphone access and uses a preset ending.

## Run locally

Use Node.js 22.13 or later.

```sh
npm ci
npm run dev
```

Use HTTPS when testing on a phone so the browser can access the camera.

## Enable optional AI features

To enable voice input, live ghost dialogue, and dialogue-based endings on your own deployment, set these server variables:

```dotenv
GAME_OPENAI_ENABLED=true
OPENAI_API_KEY=your_own_key
```

For local development, add both values to the project's `.dev.vars` file and restart the dev server. On ChatGPT Sites, configure the variables in your Site's server settings, store `OPENAI_API_KEY` as a secret, and redeploy. API use is billed to the account that owns the key. The key stays on the server.

## Credits

- **ElevenLabs** was used to create the ghost's laughter, screams and sobs, and the crow calls.
- **Meshy** was used to create 3D models for the ghost and ending characters.
