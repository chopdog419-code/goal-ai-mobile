# 3D Video Rendering Sources

This document records two upstream projects for the 5 Goal AI-assisted video production workflow.

## 1. Bob — 3D modeling and rendering for agents

- Repository: https://github.com/bndrwe/bob
- Purpose: scriptable 3D modeling, lighting, path-traced rendering, animation, and export for AI-agent workflows.
- Potential role in 5 Goal: generate reusable 3D props, environments, camera moves, animated scenes, and rendered frames for Bengali motivational / Shayari Shorts.
- Integration notes: Bob can be driven from a shell or MCP server. Its README describes PNG frames, GIF/video output, animated GLB, and exports including GLB/OBJ/STL. GPU rendering is a separate bob-gpu binary and platform support varies.
- License shown by upstream repository: MIT.

## 2. raea — Render Anything Engine

- Repository: https://github.com/shinyobjectz/raea
- Website / documentation: https://raea.io
- Purpose: render videos, motion graphics, 3D and games from React + TypeScript on the user's own GPU, using Rust + Bevy.
- Potential role in 5 Goal: create composited motion-graphics scenes, animated typography, 3D transitions, and reusable visual templates for vertical video.
- Integration notes: upstream README describes an experimental app with rough edges, especially on Linux and Windows. Validate platform support and rendering stability before relying on it in an automated production pipeline.
- License shown by upstream repository: FSL-1.1-ALv2.

## Suggested workflow

1. Shot Director creates a shot list and visual specification.
2. Use Bob for geometry, 3D assets, lighting, camera paths, and rendered scene frames where appropriate.
3. Use raea for React/TypeScript motion graphics and GPU-rendered compositions where appropriate.
4. Assemble shots, Bengali voiceover, captions, and licensed/original music in the editing stage.
5. Review the complete Short before upload. Do not publish without the channel owner's explicit approval.

## Important

These are source references, not installed dependencies. Adding this document does not install either project, configure an MCP server, or prove that either renderer is available in the current runtime. Check upstream setup instructions and the target machine's OS/GPU before integration.
