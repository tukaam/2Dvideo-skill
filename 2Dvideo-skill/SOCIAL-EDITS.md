# Social edit workflow

```sh
node createv/scripts/createv.mjs "Work smarter, not harder" --pilot --review --no-audio --out ./out/pilot
node createv/scripts/createv.mjs "Your topic" --edit short --platform reels --safe-overlay --review --out ./out/reels-review
node createv/scripts/createv.mjs "Your topic" --edit short --platform reels --captions spoken --render --cover --out ./out/reels-final
```

- `--edit short|standard|extended` selects a variable-shot 24, 40, or 60 second timeline. Override with `--seconds`. Without `--edit`, the original pacing remains. `--loop` is opt-in on social edits.
- `--opening consequence|action|question` selects the opening treatment; use `--opening-preview` and separate output directories to compare silent opening samples. `--pilot` uses a fixed paperwork story with custom prop animation.
- `--captions spoken|en|hi|dual|off` controls burned-in subtitles. English and Hindi scene-level SRTs are always written. For aligned word reveals, `--word-timings path.json` accepts a map of scene IDs to language keys (`en` or `hi`) and an array of nondecreasing onset times in seconds relative to that scene. Supply one time per whitespace-separated caption word, based on the final mixed cut. Timing is estimated without that file. Automated alignment and visemes are not included.
- `--platform shorts|reels|tiktok` applies conservative caption margins. `--safe-overlay` burns an approximate guide into the picture; omit it in final exports. `--captions off` makes a clean master. Use a separate folder for each variant. `--review` outputs a half-resolution draft and attempts an FFmpeg contact sheet. `--cover` renders a cover still; use `--frame` to choose a different frame.
- Full renders reject missing voice, failed mixing, or failed mux unless `--allow-fallback` is specified. `--no-audio` explicitly opts into silent output. The review checklist still requires watching and listening for clipping, drift, overlap and pacing.

## Simple graphics only

Add `--graphics` for a flat, character-free edit with a headline and one animated SVG per shot. The mode defaults to a 24-second variable-length edit. Use `--no-audio` for a silent video, or omit it for the normal narration path. The text is part of the graphic, so `--captions off` does not remove headlines. The diagrams are illustration templates, not data visualizations.

```sh
node createv/scripts/createv.mjs "How to organize your work" --graphics --review --no-audio --out ./out/graphics-review
node createv/scripts/createv.mjs "How to organize your work" --graphics --render --no-audio --out ./out/graphics-final
```
