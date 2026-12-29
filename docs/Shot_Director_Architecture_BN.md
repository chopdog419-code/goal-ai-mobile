# Shot Director — Storyboard-first YouTube Reel workflow

## উদ্দেশ্য

Goal AI / Hermes Agent-এর জন্য একটি reusable Shot Director workflow। ব্যবহারকারী শুধু **কয়টি শট** এবং **প্রতিটি শটে কী থাকবে** বলবেন। বাকি directing decision Agent নেবে।

## GitHub source references

- Primary harness: [ThinkFlowLab/OpenDirector](https://github.com/ThinkFlowLab/OpenDirector) — local-first creative harness; Chat, Canvas, CLI, model connections, generation history, timeline ও MP4 export এক project-এ রাখে।
- Narrative inspiration: [chrisimmel/calliope](https://github.com/chrisimmel/calliope) — experimental agentic storytelling/art framework; LLM, image generation, computer vision, vector search ও pluggable story strategies ব্যবহার করে।

**গুরুত্বপূর্ণ:** এই Calliope হলো `chrisimmel/calliope`; একই নামে থাকা অন্য story-to-video/ComfyUI প্রকল্পের সঙ্গে গুলিয়ে ফেলা যাবে না। এখানে এটিকে narrative strategy inspiration হিসেবে ব্যবহার করা হবে, ready-made video pipeline হিসেবে নয়।

## Target pipeline

`User shot count + shot descriptions`
→ Shot Director (story arc, continuity, framing, camera, timing)
→ character/location visual bible
→ প্রতি শটের still image generation
→ storyboard canvas (প্রতি শটে image + prompt + duration + action)
→ voice/dialogue + music + SFX
→ image-based animatic / storyboard preview
→ **Storyboard approval**
→ **480p draft render**
→ **Draft review / revision**
→ final render via stronger online API OR local ComfyUI
→ QC + MP4 delivery
→ optional YouTube upload only after explicit approval.

## Review gates

1. **Storyboard gate:** প্রতিটি শট approve / reject / comment / revise করা যাবে। Storyboard approve না হলে video generation শুরু হবে না।
2. **Draft gate:** 480p draft দেখে pacing, continuity, audio mix, captions ও quality যাচাই হবে। User approval ছাড়া final render হবে না।
3. **Publish gate:** YouTube upload/schedule/public করার আগে আলাদা explicit approval লাগবে।

## Render policy

- প্রথম preview: 480p, low-cost.
- Final: quality অনুযায়ী hosted API/model অথবা local ComfyUI.
- Paid batch হলে সব শটের মোট credit/API cost আগে জানাতে হবে; একবারে একটি approval নিতে হবে।
- Local render-এর hardware/model support আগে যাচাই করতে হবে।
- কোনো renderer 480p না দিলে actual output resolution স্পষ্টভাবে জানাতে হবে।

## YouTube rules

- Default 9:16 vertical Shorts.
- Bengali-first writing.
- মুখ কখনো captions/graphics দিয়ে ঢেকে দেওয়া যাবে না।
- Voice স্পষ্টভাবে background music-এর চেয়ে জোরে থাকবে।
- Poet/artist-এর নামে যাচাই ছাড়া quote দেওয়া যাবে না; original writing হলে original হিসেবে label করতে হবে।
- Final video approval ছাড়া publish নয়।

## Android Termux compatibility

বর্তমান workflow Android Termux + Hermes-এ চলছে। OpenDirector-এর published setup-এ supported desktop/server platform, Python 3.11+ এবং FFmpeg/libx264 দরকার। Android Termux-এ native install কাজ করবে ধরে নেওয়া যাবে না। Host architecture/libc এবং CLI support যাচাই না করে install বা port expose করা যাবে না।

OpenDirector MCP-এর জন্য agent host-এ local stdio process দরকার। API URL নিজে MCP endpoint নয়। Hermes-এর MCP support ও existing registrations পরীক্ষা করে তারপর private scope-এ server register করতে হবে; tools discover এবং read-only project-list/show call সফল না হওয়া পর্যন্ত connection verified বলা যাবে না।

## Files

- Agent skill: [`.agents/skills/shot-director/SKILL.md`](../.agents/skills/shot-director/SKILL.md)
- OpenDirector upstream skill: https://github.com/ThinkFlowLab/OpenDirector/blob/main/skills/opendirector/SKILL.md
- OpenDirector MCP setup: https://github.com/ThinkFlowLab/OpenDirector/blob/main/skills/opendirector/references/mcp.md
- OpenDirector user guide: https://github.com/ThinkFlowLab/OpenDirector/blob/main/docs/guides/user-guide.md
