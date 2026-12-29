# Goal AI Privacy Policy

**Effective date: 29 December 2026**

Goal AI is a personal goal-planning and learning companion. This policy explains how the current mobile app handles information.

## Information stored on your device
- Goals, task names, task completion states, and simple progress values are saved locally on your device using the app's local storage.
- The app does not require you to create an account to use its goal-tracking screens.
- The app developer does not receive these locally saved goal records through the goal-tracking feature.

## AI chat
The AI Coach feature connects to a local backend running on your own device (currently at the loopback address 127.0.0.1). That backend connects to the Hermes Gateway/runtime configured by the device owner. Messages you choose to send to the AI Coach are processed by that runtime and may be forwarded to the AI model or other services configured there. Those services may handle data under their own terms and privacy policies. Do not send sensitive personal information unless you understand and accept the policies of the services you configure.

The app developer does not operate the user's Hermes Gateway and does not receive AI chat messages through the app's local loopback connection.

## Analytics, advertising, and sale of data
The current app does not include an advertising SDK or an app-operated analytics account. The app developer does not sell personal information.

## Data retention and deletion
Goal and task data remains in the app's local storage until you delete it from within the device's app storage controls or uninstall the app. AI chat processing and retention are controlled by the Hermes runtime and any model/provider services configured by the device owner.

## Children's privacy
The app is not designed to collect personal information from children. Since the app does not require an account for local goal tracking, parents and guardians should supervise any AI services configured for a child.

## Changes
This policy may be updated when app functionality or data handling changes. The effective date above will be revised when material changes are made.

## Contact
For questions or privacy requests about the app itself, use the support page linked from the app's App Store listing. For data processed by a model provider or a self-hosted Hermes service, contact that service's operator or consult its privacy policy.
