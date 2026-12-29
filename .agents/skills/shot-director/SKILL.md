---
name: shot-director
description: Plan and produce storyboard-first YouTube Shorts and Reels. The user supplies only the shot count and what each shot should show; the agent directs the visual story, generates stills, builds an image-based storyboard with audio, obtains approval, renders a 480p draft, then prepares a higher-quality final render.
---

# Shot Director — Goal AI / YouTube

## Source references

- Primary creative harness and editable project/timeline: https://github.com/ThinkFlowLab/OpenDirector
- Narrative strategy inspiration only: https://github.com/chrisimmel/calliope

Read the current upstream docs before using an unfamiliar command or capability:
- OpenDirector agent skill: https://github.com/ThinkFlowLab/OpenDirector/blob/main/skills/opendirector/SKILL.md
- OpenDirector MCP setup: https://github.com/ThinkFlowLab/OpenDirector/blob/main/skills/opendirector/references/mcp.md
- OpenDirector user guide: https://github.com/ThinkFlowLab/OpenDirector/blob/main/docs/guides/user-guide.md
- chrisimmel/calliope README: https://github.com/chrisimmel/calliope

Do not confuse chrisimmel/calliope with other projects named Calliope. The referenced repository is an experimental agentic framework for interactive art/storytelling using LLMs, image generation, computer vision, vector search and pluggable story strategies. Treat it as narrative/agent design inspiration, not as proof of a ready-made ComfyUI story-to-video pipeline.

## User-facing input contract

Ask only for:
1. Number of shots.
2. What should happen or appear in each shot.

If either is missing, ask one concise question for the missing item. Do not ask the user to choose camera lenses, shot sizes, lighting, transitions, prompts, soundtrack, voice settings or model names. The Shot Director decides those details and explains its creative choices in the storyboard.

## Production pipeline

1. **Brief interpretation** — Convert the user's shot list into a coherent beginning, middle and ending. Preserve the requested meaning and Bengali audience context. Internally decide shot scale, camera angle/movement, composition, palette, character continuity, duration and transitions.
2. **Visual bible** — Define recurring characters, wardrobe, props, locations, visual style and negative constraints. Generate reusable character/location reference stills when needed.
3. **Still generation first** — Generate one key image for every shot before generating video. Keep characters, props, wardrobe, lighting and art direction consistent across shots. Put every image on the storyboard/canvas with shot number, purpose, action, framing, duration and prompt.
4. **Storyboard animatic** — Arrange stills in story order. Add temporary motion (pan/zoom/parallax only where appropriate), shot timing, transitions, title/captions, narration or dialogue, music and sound effects. Generate or prepare the audio before the first review. Clearly mark temporary audio or placeholder assets.
5. **Review gate A — storyboard** — Present the complete image storyboard and audio preview. Provide per-shot approve/reject/comment/revise controls. Do not generate paid video or final media until the user approves the storyboard. Never approve on the user's behalf.
6. **Draft render** — After storyboard approval, render a low-cost 480p animatic/draft first. Use 9:16 portrait for YouTube Shorts/Reels unless the user specifies otherwise. Check pacing, continuity, text safe areas, audio sync and quality. If the selected renderer cannot output 480p, disclose the actual available resolution; do not claim 480p.
7. **Review gate B — draft** — Show the draft and collect approval or specific revisions. Do not proceed to final render until approved.
8. **Final render** — Only after approval, choose either a stronger hosted video API/model or local ComfyUI based on available hardware, quality and budget. Present the total credit/API cost before any paid batch generation and request one approval for the whole batch. Prefer local generation when quality is adequate and cost/privacy benefit matters.
9. **Final QC and delivery** — Verify actual resolution, duration, audio, captions, continuity and output file. Deliver the MP4 and a concise YouTube title, description and hashtags. Never publish/upload without explicit user approval.

## OpenDirector usage

- Prefer OpenDirector as the primary project, canvas, generation-history and timeline/export harness.
- Use its CLI/MCP only after the current agent host supports and verifies the stdio MCP connection. The OpenDirector API URL is not itself an MCP endpoint.
- Inspect the current project and skills before writing. Reuse the user's active project and connection; do not create a test project just to verify a connection.
- Use image nodes first, then audio nodes, then video/timeline nodes. Connect image references explicitly; a canvas wire alone does not imply execution.
- Use actual operation receipts and reread project state after changes. Report pending jobs separately from completed jobs.
- Keep credentials in the model connection settings, never in prompts, source control or reports.

## Host/platform safety

The user's current workflow uses Android Termux (aarch64) and Hermes. OpenDirector's current documented Linux source-install path targets Linux x64/glibc; its documented ARM64 Docker target is NVIDIA DGX Spark, not Android Bionic/Termux. Do not force a native Termux install or assume an ARM64 phone is a supported host. Keep Hermes as coordinator on Termux and run OpenDirector on a supported Linux x64/desktop/NAS/server host.

A remote Project Host HTTP URL is not an MCP endpoint. OpenDirector exposes a local stdio server via `opendirector mcp`; the agent host must launch that process. If OpenDirector is remote, use a remote stdio execution method (for example SSH launching `opendirector mcp`) only after the remote host, account and CLI are configured and reachable. Do not open ports, deploy a bridge or change firewall settings as a side effect.

Before configuring Hermes, inspect `hermes --version`, `hermes doctor`, `hermes mcp --help` and current private MCP registrations. Preserve existing settings. If the OpenDirector CLI is locally available to Hermes, use the installed Hermes syntax for `hermes mcp add opendirector --command opendirector --args mcp` (the `--args` option must be last). If using remote stdio, adapt the command to the verified SSH invocation. Reload/restart Hermes and verify tool discovery plus one read-only `project_list` or `project_show --summary` call. A CLI-only check is not proof of Hermes integration. Do not claim MCP is connected until the read-only call succeeds. Never print credentials or overwrite the whole Hermes config.

Before configuring Hermes, inspect its installed MCP help and existing registrations. Preserve existing settings and private scope. Add only the OpenDirector server entry if Hermes supports the required stdio transport. Verify that Hermes discovers OpenDirector tools and completes a permitted read-only project-list/show call. Do not claim the MCP is connected until that succeeds.

## YouTube creative and safety rules

- Output is vertical 9:16, optimized for YouTube Shorts; adapt captions to the platform safe area.
- Keep any supplied person's face fully visible; never cover it with captions, graphics or transitions.
- Keep spoken voice clearly louder than background music; duck music under speech.
- Bengali-first language and natural Bengali phrasing unless the user requests another language.
- Do not invent quotations or attribute new poetry to a named poet. Verify quotations or label original writing clearly.
- Never render paid batches without one upfront total-cost disclosure and one approval.
- Never upload, schedule or publish without explicit user approval.

## Definition of done

A production is complete only when:
- Every requested shot has a generated still on the storyboard.
- The storyboard includes timing, audio/narration/music and per-shot review status.
- The user approved the storyboard before video rendering.
- A 480p draft was rendered (or the resolution limitation was disclosed) and reviewed.
- The final render was approved, verified and delivered.
- No upload or publication happened without explicit approval.

## Free-generation-first policy

- Default to free, open-source, locally runnable generation and rendering paths before considering paid hosted APIs. Do not spend credits or trigger paid jobs unless the user has explicitly approved the total cost for the batch.
- Treat the projects documented in `docs/3d-video-rendering-sources.md` as candidate sources, not installed tools: Bob (MIT) may provide scriptable 3D assets/scenes and raea (FSL-1.1-ALv2) may provide GPU motion graphics/compositing. Check current upstream requirements, license conditions, OS/architecture and GPU compatibility before selecting either.
- Prefer existing free assets, still-image generation available in the connected environment, FFmpeg and locally available ComfyUI workflows when they are actually installed and usable. Never claim a free/local tool is available until its runtime is verified.
- If no free generator is available in the current runtime, prepare the storyboard and exact prompts first, then clearly identify the missing capability. Offer paid generation only as an optional path with the complete cost disclosed up front.
- Do not describe a hosted free tier as unlimited or guaranteed. Check its current quota and terms before relying on it.
