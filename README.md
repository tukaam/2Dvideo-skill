# /createv — Topic → Bilingual 2D Anime Short (EN + हिंदी)

`/createv` is an agent skill that turns a single quoted topic or quote into a finished **vertical 9:16 anime-style short** for YouTube Shorts, Instagram Reels and TikTok — **bilingual in English + Hindi/Hinglish** — featuring the recurring cast **Aryan & Meera**.

It orchestrates four open-source skill families end-to-end:

| Family | Upstream repo | Contributes |
|---|---|---|
| **absolute** | [`dhruvjainin/absolute`](https://github.com/dhruvjainin/absolute) | phase-gated build + quality discipline, audit/verification |
| **content-skills** | [`vyralcontent/content-skills`](https://github.com/vyralcontent/content-skills) | viral hooks, bilingual script, retention, hashtags |
| **video-director** | [`win4r/video-director`](https://github.com/win4r/video-director) | treatment, timeline, camera/blocking, scene prompt sheet |
| **remotion-dev/skills** | [`remotion-dev/skills`](https://github.com/remotion-dev/skills) | the actual Remotion 1080×1920 / 30fps render |

## Usage

In an agent that has this skill installed:

```
/createv "Hard work is overrated when you ignore tools that already exist..."
/createv "100 people driving solo cars in traffic vs. taking the metro"
/createv "Buying gym equipment that collects dust vs. a shared community gym"
```

You get:

1. **Section 1 — Viral hooks & titles** (2 EN + 2 HI)
2. **Section 2 — English VO script** with timestamps
3. **Section 3 — Hindi/Hinglish VO script**
4. **Section 4 — Scene-by-scene 2D anime prompt sheet** (10–12 scenes)
5. **Section 5 — Shorts tags & hashtags** (EN + HI)
6. **A rendered `video.mp4`** — 1080×1920, 30 fps, ~40 s, H.264, bilingual captions, seamless loop, **with English voiceover + lo-fi music + SFX**
7. **Dual-audio deliverables** — `video_hi.mp4` (Hindi/Hinglish voiceover) and `video_dual_audio.mkv` with **two selectable audio tracks** tagged `eng` and `hin`

## CLI (works standalone)

```bash
# generate the project + content files
node createv/scripts/createv.mjs "Hard work is overrated when you ignore tools that already exist..."

# generate + render a look-proof still
node createv/scripts/createv.mjs "your topic" --out ./out/demo --still --frame 45

# generate + render the full MP4
node createv/scripts/createv.mjs "your topic" --out ./out/demo --render

# fast draft (first 3 seconds only)
node createv/scripts/createv.mjs "your topic" --out ./out/demo --render --frames 0-90
```

Flags: `--out <dir>`, `--render`, `--still`, `--frame <n>`, `--frames <a-b>`, `--fps 30`, `--width 1080`, `--height 1920`, `--slug <name>`.

## Install

The skill lives in `createv/`. Copy it into your global agent skills directory:

**PowerShell (Windows)**
```powershell
./install.ps1
```

**Bash (macOS / Linux)**
```bash
./install.sh
```

This copies `createv/` into `~/.agents/skills/createv/`.

Manual:
```bash
cp -r createv ~/.agents/skills/createv
```

## What's inside

```
createv-skill/
├── README.md
├── LICENSE
├── .gitignore
├── install.ps1
├── install.sh
└── createv/                     # ← the installable skill
    ├── SKILL.md
    ├── references/
    │   ├── pipeline.md
    │   ├── cast-bible.md
    │   ├── scene-sheet-template.md
    │   └── qa-checklist.md
    ├── scripts/
    │   └── createv.mjs
    └── template/                # complete Remotion project (1080×1920, 30fps)
        ├── package.json
        ├── tsconfig.json
        ├── remotion.config.ts
        └── src/…
```

## Requirements

- Node.js ≥ 18
- Internet on first render (Remotion downloads its Chrome Headless Shell ~130 MB)
- Approved `esbuild` postinstall (if npm blocks it: `node node_modules/esbuild/install.js`)
- **Audio**: `ffmpeg` on PATH (or Remotion's bundled ffmpeg), Python 3 + `numpy`, and Windows SAPI voices (built into Windows 10/11). On non-Windows or without these, the render falls back to a music-only/silent track and warns.

## Dual-language audio

The English track uses SAPI **David** (Aryan) and **Zira** (Meera). Because most Windows installs ship only English voices, the Hindi track reads **Hinglish transliteration** so it stays intelligible. Both tracks get a lo-fi music bed + scene SFX, then the silent render is muxed into three files:

```
out/video.mp4            → English audio (main)
out/video_hi.mp4         → Hindi audio
out/video_dual_audio.mkv → both audio tracks (eng + hin)
```

## Verification

The skill includes a QA gate (`references/qa-checklist.md`). A rendered output is only "done" when:
MP4 exists · 1080×1920 · 30 fps · 35–40 s · both languages on screen · locked character designs · hook in first 3 s · loop matches frame 0 · deterministic render.

## Publish to GitHub

This folder is already a git repo with the first commit made. To publish:

```bash
# option A: GitHub CLI
gh repo create createv-skill --public --source=. --remote=origin --push

# option B: manual (create the empty repo on github.com first, then)
git remote add origin https://github.com/<your-user>/createv-skill.git
git push -u origin main
```

## License

MIT — see `LICENSE`. The four upstream skill families keep their own licenses; this repo only references and orchestrates them.
