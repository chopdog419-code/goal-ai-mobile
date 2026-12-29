# Goal AI Mobile

Goal AI is an Expo / React Native productivity and learning app for the Goal Jarvis project.

## Included in the app

- **Dashboard:** goal summary, task completion and a seven-day activity view.
- **Goals:** create goals, track steps and keep data on the device.
- **Progress:** completion percentage, daily activity and a streak calculated from actual task completions.
- **AI Goal Coach:** Bengali/English chat through the local Hermes Gateway bridge.
- **Learning Hub:** a searchable 140-topic software engineering roadmap across seven learning paths. Selecting a topic prepares a focused lesson prompt for Goal Jarvis.
- **Research Workspace:** submits research briefs to the configured Hermes runtime and instructs it to distinguish verified facts from inference and never invent citations.
- **Voice Assistant:** accepts Android keyboard voice dictation and sends the transcribed text to Goal Jarvis. This is not native in-app recording or spoken TTS yet.
- **Appointment Booking:** saves the user's Cal.com booking-page URL and opens the hosted scheduling flow. A Cal.com account, published event type and connected calendar must be configured by the account owner. Booking records are not yet synchronized back into Goal AI.
- **Human Support:** stores support notes locally on the device. They are not delivered to a support team until a ticketing/email backend is connected.
- **More tools:** navigation to Learning, Voice, Booking, Support, Progress and Profile.

## Requirements

- Node.js 22.13 or newer
- Expo SDK 58 toolchain
- Android device with the Goal AI app installed
- Hermes CLI installed and authenticated in Termux for live AI chat

## Android / Termux setup

From the project directory:

```sh
npm ci
npm run backend
```

Keep the backend process running in Termux. In another Termux session, start the Expo development server:

```sh
npx expo start
```

The app connects to `http://127.0.0.1:8765`. The bridge binds only to loopback and keeps the one-time Hermes Gateway attach ticket on the backend; do not expose this port to the public internet.

## Build

Use the existing EAS project and profiles in `eas.json`. A new Android build is required to include code changes in an installed APK. Do not interrupt an EAS build that is already running.

## Integrations still required for a public production release

The current repository does not contain credentials or a configured service for:
- Native microphone capture and spoken AI responses
- Sending appointment requests to a real booking provider
- Delivering support tickets to a human support inbox
- Google Workspace OAuth and API access
- Push notifications and scheduled reminders
- User accounts and encrypted cloud synchronization

These services must be connected and tested before describing those capabilities as live. Never commit API keys, OAuth secrets, signing credentials or `.env` files.
