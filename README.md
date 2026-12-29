# Goal AI Mobile

Expo / React Native mobile application for the Goal Jarvis project.

## Development

Install dependencies with `npm install`, then start the Expo development server with `npx expo start`.

## Current status

- The Expo application scaffold is committed.
- The 140-topic software engineering knowledge base and learning progress files are committed under `knowledge/`.
- The current `App.tsx` is still the default Expo starter screen. AI chat, research, voice, scheduling, Google Workspace integration, and Hermes connectivity are not implemented yet.
- Do not put API keys, OAuth secrets, or `.env` files in Git.

## Architecture note

The mobile app should connect to a separately hosted, authenticated backend/Hermes runtime. Do not attempt to run the OpenJarvis Linux/macOS installer directly inside Android Termux.
