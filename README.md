# Faceless Shorts Skill

Generate complete **9:16 vertical Shorts, TikToks, and Reels (`1080×1920`, `30 fps`)** 100% locally in code—script, AI narration voice, word-synced captions, procedural sound effects, background music, animated 2D/3D scenes, QA contact sheet, and final MP4.

**$0 per video. Zero AI video generators, zero paid API keys, zero cloud rendering.**

Works out of the box with **Antigravity**, **Claude Code**, **Codex CLI**, **Gemini CLI**, and **Cursor**.

---

## 7 Built-In Animation Styles

Each style includes a visual **style sheet**, a detailed **`STYLE.md` manual**, and a complete working **`example/` project** ready to scaffold and render.

| Style | Folder | Length | What It Creates | Docs & Sheet |
|---|---|---|---|---|
| **Deep Dive 3D** | `deep-dive` | 30–45 s | Flagship Three.js 3D explainers ("What happens if...?") with sculpted sets & x-ray internals | [STYLE.md](skills/faceless-shorts/styles/deep-dive/STYLE.md) · [Sheet](skills/faceless-shorts/styles/deep-dive/style-sheet.png) |
| **Night File 3D** | `night-file` | 30–45 s | Dark 3D single-light crime/mystery scenes, typewriter dates, case-file inserts | [STYLE.md](skills/faceless-shorts/styles/night-file/STYLE.md) · [Sheet](skills/faceless-shorts/styles/night-file/style-sheet.png) |
| **Inside Out** | `inside-out` | 25–40 s | Clean 2D vector x-ray body/science explainers with punchy captions | [STYLE.md](skills/faceless-shorts/styles/inside-out/STYLE.md) · [Sheet](skills/faceless-shorts/styles/inside-out/style-sheet.png) |
| **Stick Story** | `stick-story` | 30–45 s | "What would you do if...?" survival steps with expressive stick characters & step cards | [STYLE.md](skills/faceless-shorts/styles/stick-story/STYLE.md) · [Sheet](skills/faceless-shorts/styles/stick-story/style-sheet.png) |
| **Paper Atlas** | `paper-atlas` | 30–45 s | Historical storytelling with textured parchment maps, crimson routes & gold ribbons | [STYLE.md](skills/faceless-shorts/styles/paper-atlas/STYLE.md) · [Sheet](skills/faceless-shorts/styles/paper-atlas/style-sheet.png) |
| **Tall Tale 3D** | `tall-tale` | 40–60 s | Playful storytime shorts: 2D cartoon puppets inside a sunny 3D small town | [STYLE.md](skills/faceless-shorts/styles/tall-tale/STYLE.md) · [Sheet](skills/faceless-shorts/styles/tall-tale/style-sheet.png) |
| **Cutaway 2D** | `cutaway-2d` | 30–45 s | Dramatic 2D puppet stories on continuous multi-level cutaway dioramas with whip-pan blur | [STYLE.md](skills/faceless-shorts/styles/cutaway-2d/STYLE.md) · [Sheet](skills/faceless-shorts/styles/cutaway-2d/style-sheet.png) |

<details>
<summary>Preview style sheets</summary>

![Deep Dive 3D Style Sheet](skills/faceless-shorts/styles/deep-dive/style-sheet.png)
![Cutaway 2D Style Sheet](skills/faceless-shorts/styles/cutaway-2d/style-sheet.png)

</details>

---

## Installation

### Option 1: Install with the Agent Skills CLI (Recommended)

```bash
npx skills add <YOUR_USERNAME>/<YOUR_REPO>
```

### Option 2: Use Directly as an Antigravity Workspace

Clone this repository and open the folder in Antigravity. The included [`.agents/skills.json`](.agents/skills.json) automatically registers `skills/faceless-shorts/`.

```bash
git clone https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
```

### Option 3: Manual Copy (Global Install)

Copy `skills/faceless-shorts` into your agent's global skills directory:

- **Antigravity / Gemini CLI / Codex CLI:**
  ```bash
  mkdir -p ~/.agents/skills
  cp -R skills/faceless-shorts ~/.agents/skills/
  ```
- **Claude Code:**
  ```bash
  mkdir -p ~/.claude/skills
  cp -R skills/faceless-shorts ~/.claude/skills/
  ```

---

## One-Time Computer Setup

### Prerequisites
- **Node.js 22+** (`node -v`)
- **ffmpeg & ffprobe** (`brew install ffmpeg` on macOS · `winget install ffmpeg` on Windows · `sudo apt install ffmpeg` on Linux)
- **Google Chrome** (or Chromium / Microsoft Edge; override with `CHROME=/path/to/chrome`)
- **Python 3.10+** (or [`uv`](https://docs.astral.sh/uv/))
- **Windows users:** run shell scripts inside **Git Bash** (included with Git for Windows)

### Setup & Self-Test (~0.9 GB free local model download)

Run once after installing the skill:

```bash
bash skills/faceless-shorts/scripts/setup.sh
```

`setup.sh` checks system tools, creates a local Python venv in `~/.faceless-shorts/venv` (`numpy`, `scipy`, `kokoro-onnx`, `faster-whisper`), and downloads the free **Kokoro** voice model (~340 MB) + **Whisper `small.en`** word-alignment model (~0.5 GB). Expect `All set` at the end.

Verify every style renders cleanly end-to-end:

```bash
bash skills/faceless-shorts/scripts/selftest.sh
```

*(Pass `--no-voice` to verify rendering before downloading the voice/Whisper models.)*

---

## Usage Examples

Start a new session in Antigravity, Claude Code, Codex, or Cursor and ask:

- **Deep Dive 3D:** *"Use faceless-shorts to make a Deep Dive 3D short: What happens if you crack your knuckles every day?"*
- **Cutaway 2D:** *"Use faceless-shorts in cutaway-2d style to explain why jumping in a falling elevator won't save you."*
- **Stick Story:** *"Make a Stick Story survival short: What should you do if your car sinks in water?"*
- **Own Voiceover Mode:** *"Make an Inside Out short about caffeine—let me record my own voiceover (`--audio`)."*

Generated video projects are written to `~/faceless-shorts/<short-name>/` so your skill repository stays clean.

---

## How the Pipeline Works

```text
script.json
   ├─▶ voice.py (Kokoro local TTS) ──▶ data/narration.wav + data/lines.json
   │      (or your own recording via words.py --audio, or timing estimate via estimate.py)
   ├─▶ words.py (Whisper alignment) ──▶ data/words.json (per-word timestamps)
   ├─▶ src/shots.js                 ──▶ coded 2D Canvas / Three.js scenes + sound cues
   ├─▶ tools/mix.py                 ──▶ voice + ducked music + procedural SFX -> data/mix.wav
   └─▶ tools/capture.mjs            ──▶ QA contact sheet (review/all.jpg) -> final 1080×1920 MP4
```

Optional: when you explicitly ask, [`SKILL.md`](skills/faceless-shorts/SKILL.md) includes instructions for uploading a finished Short to YouTube via **Zapier** (confirming title, visibility, and category with you beforehand).

---

## Repository Structure

```text
.
├── .agents/
│   └── skills.json                 # Auto-registers skills/ for Antigravity workspaces
├── .gitignore                      # Ignores OS metadata, venvs, renders, review frames
├── README.md                       # You are here
└── skills/
    └── faceless-shorts/
        ├── README.md               # Skill-level quick reference
        ├── SKILL.md                # Core workflow & rules followed by the AI agent
        ├── scripts/
        │   ├── setup.sh            # Checks tools, builds ~/.faceless-shorts/venv, downloads models
        │   ├── selftest.sh         # End-to-end verification across all 7 styles
        │   ├── new_video.sh        # Scaffolds a style example into ~/faceless-shorts/<name>/
        │   ├── py                  # Python runner targeting ~/.faceless-shorts/venv
        │   ├── voice.py            # Local Kokoro TTS + exact sentence pause detection
        │   ├── words.py            # Local Whisper word-level alignment (+ own audio support)
        │   └── estimate.py         # Text-length timing fallback (captions-only preview)
        └── styles/
            ├── cutaway-2d/
            ├── deep-dive/
            ├── inside-out/
            ├── night-file/
            ├── paper-atlas/
            ├── stick-story/
            └── tall-tale/
```

---

## Licenses & Open-Source Components

- **Inter font** (`fonts/Inter-*.otf`): SIL Open Font License 1.1
- **Caladea font** (`fonts/Caladea-Bold.ttf`): SIL Open Font License 1.1
- **Three.js** (`styles/*/example/vendor/`): MIT License (see `LICENSE-three.txt` inside vendor folders)
- **Downloaded local runtime dependencies (installed by `setup.sh`):**
  - **Kokoro-82M** (Apache-2.0) via `kokoro-onnx` (MIT)
  - **faster-whisper** & **Whisper `small.en`** (MIT)
  - **NumPy** & **SciPy** (BSD)
