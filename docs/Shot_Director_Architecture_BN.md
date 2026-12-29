# Shot Director — সম্পূর্ণ Storyboard-first YouTube Reel Architecture

## 1. লক্ষ্য ও user input contract

ব্যবহারকারী শুধু দুটি বিষয় দেবেন:
1. মোট কয়টি শট।
2. প্রতিটি শটে কী দেখা যাবে বা কী ঘটবে।

Shot Director নিজে story arc, shot size, camera angle/movement, composition, lighting, visual style, character continuity, shot duration, transition, narration, music, SFX এবং caption timing নির্ধারণ করবে। প্রয়োজনীয় input অনুপস্থিত হলে একবারে একটি সংক্ষিপ্ত প্রশ্ন করবে। অপ্রয়োজনীয় technical choice ব্যবহারকারীর ওপর চাপাবে না।

Default output: Bengali-first, 9:16 vertical YouTube Shorts/Reels. অন্য format চাইলে সেটি অনুসরণ করবে।

## 2. Source map — কোন source কী কাজ করবে

| Source | দায়িত্ব | কী করবে না |
|---|---|---|
| Hermes Agent | User-facing coordinator; Shot Director skill চালাবে, কাজ ভাগ করবে, approvals ও tool calls orchestrate করবে | নিজে video editor বা model server নয় |
| OpenDirector | Primary production harness: project, canvas, assets, generation history, timeline, render/export; Hermes-এর জন্য MCP/CLI interface | Model API key Hermes prompt বা GitHub-এ রাখা নয় |
| chrisimmel/calliope | Narrative design inspiration: story strategies, multimodal input থেকে story continuation, narrative sequencing | সরাসরি dependency নয়; ready-made ComfyUI/Shorts pipeline বলে দাবি নয় |
| ComfyUI | Local inference backend: image/video/audio workflow execution, model nodes ও custom workflow | Android phone-এ GPU/video model চলবে ধরে নেওয়া নয় |
| Hosted image/video/audio APIs | Local capacity/quality যথেষ্ট না হলে still, motion, voice, music/SFX generation | User-এর upfront approval ছাড়া paid batch নয় |
| FFmpeg / ffprobe | Media assembly/encode, audio mix, format conversion ও output inspection (যেখানে OpenDirector export path ব্যবহার করে) | Quality review-এর বিকল্প নয় |
| GitHub | Skill, workflow JSON, configuration templates, docs, versioning ও review | Secrets, API keys, private media assets commit নয় |
| YouTube | Final approved MP4 publish destination | Final approval ছাড়া upload/schedule/public নয় |

### Source selection rationale

- **OpenDirector is the system of record** for the editable production project. Use its supported project/asset/canvas/timeline commands and operation receipts.
- **Calliope is a design reference only.** Borrow the concept of pluggable story strategies and narrative continuity; do not install its stack into Hermes unless a later engineering task proves a concrete need.
- **ComfyUI is a generation service**, not the storyboard/project database. Keep workflows versioned separately and record workflow/model metadata with each generated asset.
- **Hermes is the orchestrator**, not the renderer. It should call OpenDirector through a verified MCP connection and use other generation providers through supported integrations.

## 3. End-to-end production flow

`Brief → Shot plan → Visual bible → Still images → Storyboard → Audio → Animatic → Approval A → 480p draft → Approval B → Final render → QC → Delivery → Optional publish`

### Stage A — Brief and directing

1. Parse shot count and shot descriptions.
2. Arrange a coherent opening, development and ending without changing the user's intended message.
3. Produce a shot manifest with stable IDs: `shot-001`, `shot-002`, etc.
4. Define visual bible: characters, wardrobe, props, locations, palette, lighting, style and negative constraints.
5. For recurring subjects, create reference sheets and reuse them across shots.

### Stage B — Still-first storyboard

1. Generate one key still for every shot before any video generation.
2. Reuse character/location references and record seed/model/workflow/prompt where available.
3. Store each image as a project asset; connect it to its shot node/card.
4. Each storyboard card includes: shot ID, purpose, action, image, framing, camera intent, duration, transition, prompt, continuity notes and review state.
5. Regenerate only rejected/weak shots; preserve approved shots and their asset IDs.

### Stage C — Audio and animatic

1. Prepare narration/dialogue, music and SFX before the storyboard review.
2. Record audio source, language, voice identity, duration and licensing/source metadata.
3. Place audio on a timing track aligned to the shot manifest.
4. Build an image-based animatic using stills, timed cuts, restrained pan/zoom/parallax and transitions.
5. Mix speech clearly above music; duck music under speech. Keep SFX purposeful and not louder than dialogue.
6. Clearly label placeholder audio or temporary motion.

### Gate A — storyboard review

Show the complete storyboard and audio/animatic preview. Per-shot controls: approve, reject, comment, revise. Global actions: approve all, request changes. No video generation until the user approves the storyboard. Never infer approval from silence.

### Stage D — 480p draft

After Gate A approval:
- Render a low-cost 480p draft/animatic first, preferably 9:16 and intended duration.
- Verify actual output dimensions; if the chosen path cannot produce 480p, report its actual resolution.
- Inspect pacing, story clarity, continuity, face visibility, caption safe areas, audio sync, voice/music balance and ending.
- Keep draft assets separate from final assets.

### Gate B — draft review

Present the actual draft. Accept approve or revision notes. No final paid render until approval. A revision should invalidate only affected shots/audio/timeline sections where possible.

### Stage E — final render strategy

Choose automatically based on capability, hardware, quality and budget:
- **Local path:** OpenDirector + configured ComfyUI workflow when the model fits available RAM/VRAM and quality is acceptable.
- **Hosted path:** stronger image/video/audio API when local quality or capacity is insufficient.
- **Hybrid path:** local stills/storyboard/audio plus hosted motion generation for selected shots.

Before a paid batch, calculate and disclose the total estimated credits/API cost for all selected shots, then request one approval for the batch. Do not ask for repeated per-shot approvals. Never claim an estimate is an exact bill.

### Gate C — final approval and publish

1. Run final QC and deliver the MP4.
2. Prepare YouTube title, description, hashtags and thumbnail asset.
3. Ask explicit approval before uploading, scheduling or making the video public.
4. After publishing, report the real URL/status only when confirmed by the YouTube integration.

## 4. Asset and project data contract

Every production has a project ID and a manifest. Suggested manifest fields:

- `project_id`, `title`, `language`, `aspect_ratio`, `target_duration`, `fps`
- `visual_bible`: characters, locations, props, style and continuity rules
- `shots[]`: `shot_id`, `description`, `narrative_role`, `duration_sec`, `image_asset_id`, `audio_cues[]`, `motion_plan`, `transition`, `review_status`
- `assets[]`: asset ID, type, URI/path, source/model, workflow version, prompt/seed if available, created time and license/source note
- `approvals`: storyboard, draft and final states with timestamps and user decision
- `renders[]`: stage, resolution, fps, duration, output path, provider, cost estimate and QC status

Use OpenDirector project/asset IDs as canonical references when available. Do not treat a canvas wire as proof a generation job ran; inspect operation receipts and reread project state.

## 5. MCP and runtime integration

### Target topology

`Hermes on Android Termux → MCP stdio client process → OpenDirector CLI/MCP on a supported host → OpenDirector Project Host → ComfyUI and/or hosted model services`

OpenDirector's `opendirector mcp` is a local stdio MCP server. Its HTTP Project Host URL is not itself an MCP endpoint. The MCP process must run in an environment where the OpenDirector CLI and selected project are accessible.

### Android Termux compatibility finding

The user's Hermes host is Android Termux on `aarch64`. OpenDirector's current documented source install requires Python 3.11+, FFmpeg with libx264 and ffprobe; its Linux source-install instructions are for Linux x64/glibc 2.35+, while its ARM64 Docker note names NVIDIA DGX Spark. Android/Termux (Bionic libc) is not a documented supported target. Therefore:
- Do not run an unverified `pip install opendirector` or force native installation in Termux.
- Keep Hermes in Termux as coordinator if it is already working.
- Run OpenDirector on a supported Linux x64 host, desktop, NAS or server.
- To connect Hermes in Termux, the agent host must be able to launch the OpenDirector MCP stdio process. If OpenDirector is remote, use a documented/verified remote execution arrangement (for example an SSH stdio command only after host access is configured); do not assume the Project Host HTTP URL is an MCP endpoint.
- Do not open public ports, deploy a bridge, change firewall rules or expose project files as a side effect.

### Hermes verification sequence

Run on the actual Android Termux device, not in this documentation environment:

1. `hermes --version`
2. `hermes doctor`
3. `hermes mcp --help`
4. `hermes mcp list` (or the exact list/status subcommand shown by installed help)
5. Check `~/.hermes/config.yaml` without printing secrets; preserve all existing registrations.
6. Once the supported OpenDirector host/CLI is available, run its `opendirector mcp config` and use Hermes' supported `hermes mcp add` flow or merge only the required private-scope entry.
7. Run `hermes mcp test opendirector` if supported by the installed version; restart session or `/reload mcp`.
8. Confirm Hermes discovers OpenDirector tools and performs one read-only `project_list` or `project_show --summary` call.
9. Record exact CLI version, host, transport, scope, discovered tools and read-only verification result. Until step 8 succeeds, status remains **not verified**.

Never replace the user's existing Hermes config wholesale. Do not echo tokens, API keys or environment values in terminal output or GitHub.

## 6. Security, permissions and cost

- Keep API credentials in provider/OpenDirector settings or Hermes secret environment store; never in GitHub, manifests or prompts.
- Keep MCP registration in the user's private config scope.
- Verify only with read-only project calls. Do not create a test project or submit a generation job just to test MCP.
- Paid generation is a separate approval boundary; show one total estimate before the batch.
- Editing a project, deleting assets, changing global settings, opening ports and publishing are separate actions with their own authorization.
- Preserve original uploads and approved assets; use versioned outputs rather than destructive replacement.

## 7. Definition of done

- Shot Director accepts only shot count + shot descriptions as the normal brief.
- Every shot has a still image on the storyboard.
- Visual bible and shot manifest preserve continuity.
- Audio is present and timed in the animatic.
- Per-shot review works and Gate A blocks video generation.
- 480p draft is rendered and its actual properties verified (or limitation documented).
- Gate B blocks final render until approval.
- Local/hosted/hybrid route is selected based on real capability and total paid cost is disclosed before paid batch.
- Final output passes QC and is delivered.
- YouTube publishing remains blocked until explicit approval.
- Hermes↔OpenDirector MCP is called verified only after actual tool discovery plus a successful read-only project call.

## 8. Upstream references

- OpenDirector: https://github.com/ThinkFlowLab/OpenDirector
- OpenDirector Agent skill: https://github.com/ThinkFlowLab/OpenDirector/blob/main/skills/opendirector/SKILL.md
- OpenDirector MCP setup: https://github.com/ThinkFlowLab/OpenDirector/blob/main/skills/opendirector/references/mcp.md
- OpenDirector installation: https://github.com/ThinkFlowLab/OpenDirector/blob/main/docs/guides/installation.md
- Calliope: https://github.com/chrisimmel/calliope
- Hermes MCP docs: https://hermesagent.com/docs/user-guide/features/mcp
