# Goal AI Mobile

Expo / React Native mobile application for the Goal Jarvis project.

## Development

Install dependencies with `npm install`, then start the Expo development server with `npx expo start`.

## Current status

- The Expo application scaffold is committed.
- The 140-topic software engineering knowledge base and learning progress files are committed under `knowledge/`.
- The Goal Jarvis dashboard and an in-app Bengali/English AI Chat screen are implemented.
- A local Node bridge connects the mobile app to Hermes Gateway using one-time attach tickets held only by the backend. Research, voice, scheduling, and Google Workspace modules remain unimplemented.
- Do not put API keys, OAuth secrets, or `.env` files in Git.

## Architecture note

The mobile app should connect to a separately hosted, authenticated backend/Hermes runtime. Do not attempt to run the OpenJarvis Linux/macOS installer directly inside Android Termux.


## Local Hermes backend (Android / Termux)

The mobile app talks only to a loopback backend at `http://127.0.0.1:8765`. The backend stays on the Android device and keeps the one-time Hermes Gateway attach ticket out of the app.

Requires Node.js 22.13 or newer (the current Expo SDK 58 toolchain also requires Node 22.13+). Start the bridge from Termux:

```sh
cd ~/goal-ai-mobile
node server/gateway-bridge.mjs
```

The bridge runs `hermes gateway attach --json --start` when a chat request arrives, opens the authenticated `hermes-gateway-v1` WebSocket, and uses `session.create` / `session.resume` plus `prompt.submit`. It binds only to `127.0.0.1`; do not expose this port to the public internet.

Keep this process running while using AI Chat. The existing installed APK must be rebuilt after the current EAS build finishes to include the new chat screen. Do not stop an in-progress EAS build to apply these changes.
