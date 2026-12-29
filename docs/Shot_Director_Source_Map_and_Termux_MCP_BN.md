# Shot Director — Source responsibilities and integration map

## Responsibilities
- **Hermes Agent:** user-facing coordinator; interprets the two-field brief, runs the Shot Director skill, routes tasks and enforces approval gates.
- **OpenDirector:** primary production harness and project system of record; assets, canvas/storyboard, generation history, timeline, MCP/CLI and export.
- **chrisimmel/calliope:** inspiration for pluggable story strategies and multimodal narrative continuity only; not a required runtime dependency.
- **ComfyUI:** local model execution backend for image/video/audio workflows. Workflow JSON and model metadata should be versioned independently.
- **Hosted APIs:** optional quality/capacity fallback for image, video, voice, music and SFX. Paid batch requires one upfront total-cost approval.
- **FFmpeg/ffprobe:** media encode/mix/inspection utilities where appropriate.
- **GitHub:** source control for skills, architecture, non-secret workflow templates and review.
- **YouTube:** delivery target, with explicit final publish approval.

## Data flow
User brief → Shot Director plan → visual bible → stills → storyboard cards → audio/timing → animatic → storyboard approval → 480p draft → draft approval → final local/hosted/hybrid render → QC → delivery → optional YouTube publish.

## Canonical data
Keep a project ID, stable shot IDs, asset IDs, prompts/model/workflow metadata, duration, transitions, audio cues, review state and approval timestamps. OpenDirector IDs are canonical when available. Reread project state after every write and trust operation receipts, not assumptions.

## Host topology and Android boundary
Hermes currently runs on Android Termux/aarch64. OpenDirector's documented Linux source path targets x64/glibc; the documented ARM64 Docker target is NVIDIA DGX Spark, not Android Bionic/Termux. Do not force a native Termux install. Run OpenDirector on a supported Linux x64/desktop/NAS/server host. Hermes needs to launch the OpenDirector CLI's local stdio MCP process; a Project Host HTTP URL is not an MCP endpoint. A remote host requires a verified remote stdio execution arrangement and working access; do not open ports or deploy bridges without a separate plan.

## Verification contract
On the actual Termux device, inspect Hermes version, doctor output, MCP help and current private config. Preserve existing entries. Register only after a supported OpenDirector CLI/host is available. Verify Hermes tool discovery and one read-only project-list/show call. CLI-only success is not proof of Hermes integration. Until then mark MCP as not verified.

## Safety and approvals
Never commit secrets or private media. Never start paid generation without one total estimate and one approval. Never publish to YouTube without explicit approval. Keep storyboard and draft review gates mandatory.
