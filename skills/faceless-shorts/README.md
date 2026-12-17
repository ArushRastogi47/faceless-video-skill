# Faceless Shorts Skill

Narrated faceless vertical shorts (**YouTube Shorts, TikTok, Reels** — `1080×1920`, `30 fps`) made 100% in code on your computer: script, AI voice, word-synced captions, 2D/3D animation, procedural sound effects, and music, rendered cleanly to MP4. No AI video APIs, no API keys, no credits.

Works with **Antigravity**, **Claude Code**, **Codex CLI**, **Gemini CLI**, and **Cursor**.

**Styles** (each has a `style-sheet.png`, `STYLE.md` guide, and working `example/` project):
1. **Deep Dive 3D** (`deep-dive`, flagship): stylized 3D "What happens if…?" explainers. Example: *What happens if you hold your breath?*
2. **Night File 3D** (`night-file`): unsolved mysteries and true crime in dark 3D rooms. Example: *The man who jumped out of a plane* (D.B. Cooper).
3. **Inside Out** (`inside-out`): flat 2D x-ray explainers. Example: *What if you swallow gum?*
4. **Stick Story** (`stick-story`): stick-figure survival steps. Example: *What if the power went out for 3 days?*
5. **Paper Atlas** (`paper-atlas`): history in cut paper and maps. Example: *How one bakery burned down London*.
6. **Tall Tale 3D** (`tall-tale`): funny true stories with flat 2D cartoon people in a sunny 3D world. Example: *The girl who was mailed to grandma*.
7. **Cutaway 2D** (`cutaway-2d`): dramatic 2D puppet stories on continuous surface-to-underground cutaway dioramas with whip-pan blur. Example: *Why you never climb down after them*.

**How it works**
`script.json` → Kokoro voice (`$0`, local) → Whisper word timings (`$0`, local) → shots drawn in code with cuts & captions timed to words → procedural SFX + ducked music → headless Chrome captures every frame → `ffmpeg` renders MP4. Your agent inspects the full contact sheet (`review/all.jpg`) before showing you the final video.

Optional: when asked, the agent can upload the finished Short to your YouTube channel through Zapier (confirming title, visibility, and category first).

**Needs:** Node.js 22+, `ffmpeg`, Google Chrome (or Chromium), Python 3.10+ (or `uv`), ~1 GB disk space for local voice & Whisper models. On Windows, run scripts in Git Bash.

**Install & Verify:**
- **Antigravity / Gemini CLI / Codex CLI:** place under `.agents/skills/faceless-shorts/` or `~/.agents/skills/faceless-shorts/` (or keep this repo's `.agents/skills.json` + `skills/` layout).
- **Claude Code:** place at `~/.claude/skills/faceless-shorts/`.
- Run once:
  ```bash
  bash scripts/setup.sh      # prints "All set"
  bash scripts/selftest.sh   # prints "SELFTEST PASSED"
  ```

**Layout:** `SKILL.md` (agent workflow) · `scripts/` (`setup`, `selftest`, `new_video`, `py`, `voice`, `words`, `estimate`) · `styles/<style>/` (`style-sheet.png`, `STYLE.md`, `example/`).

**Licenses:** Inter & Caladea fonts (SIL OFL 1.1), bundled Three.js (MIT, `vendor/LICENSE-three.txt`). Installed on first use: Kokoro-82M (Apache-2.0) via `kokoro-onnx` (MIT), `faster-whisper` + Whisper `small.en` (MIT), `numpy`, `scipy` (BSD).
