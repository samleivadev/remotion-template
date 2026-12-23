# CLAUDE.md

Remotion 4 + TypeScript project for motion graphics that get exported into a video editor.
The starter look is deliberately neutral. Follow the **Client brand** section below when it's filled in.

## Project structure

```
remotion.config.ts        CLI defaults (overwrite output, default image format)
src/
  index.ts                entry point (registerRoot)
  Root.tsx                registers every composition: id, size/fps, duration, schema, defaultProps
  config/video.ts         canvas settings: resolution, fps, safe-area margins (single source of truth)
  lib/motion.ts           useEnterExit, useUnit, useTiming, useSafeArea
  lib/fonts.ts            Google font loading (@remotion/google-fonts)
  compositions/           one file per graphic (component + zod schema)
public/                   static assets: fonts/, images/, sfx/ (reference with staticFile())
out/                      renders (git-ignored)
```

## Canvas settings live in one file

Resolution and fps are defined **only** in `src/config/video.ts` (`RESOLUTION`, `FPS`, `PRESETS`,
`seconds()`). Default is 1920x1080 at 30fps. Compositions spread `{...VIDEO}` from there.
- Never hard-code width, height or fps in a composition. Read them with `useVideoConfig()`.
- Time motion in seconds (`useTiming()` / `seconds()`), not raw frame counts, so changing fps doesn't change speed.
- Size elements with `useUnit()(px)` on a 1080p grid, so 4K renders scale cleanly.
- Keep text inside the title-safe area (`useSafeArea().title`, a 10% inset).

## Rule: every animation needs a full enter and exit

Nothing may be visible on frame 0 or on the last frame. Every element animates in and animates out
completely before the composition ends, so the clip never pops or cuts mid-animation in an editor.
- Prefer `useEnterExit()` from `src/lib/motion.ts`. Its exit finishes exactly on the last frame.
- Stagger exits (usually in reverse of the enters) with `exitEndsBefore`.
- Clamp `interpolate` (`extrapolateLeft/Right: "clamp"`).
- Check by rendering the last frame: `npx remotion still <id> out/check.png --frame=-1`.

## Adding a graphic

1. Create `src/compositions/<Name>.tsx` exporting the component and `<name>Schema` (zod, `zColor()` for colors).
2. Register it in `src/Root.tsx` with `{...VIDEO}` first, then `id`, `component`, `schema`, `defaultProps` and `durationInFrames={seconds(n)}`.
   Write `defaultProps` inline and keep `{...VIDEO}` before `id`, or Remotion Studio can't save edits from its props panel.
3. If it has no background, add `calculateMetadata={transparentDefaults}` so it renders as ProRes 4444 with alpha by default.
4. Run `npm run typecheck`.

## Commands

```bash
npm run studio       # live preview at http://localhost:3000
npm run typecheck    # tsc --noEmit
```

MP4 (H.264, no alpha):
```bash
npx remotion render <id> out/<id>.mp4 --codec=h264 --crf=18
```

Transparent (ProRes 4444 with alpha):
```bash
npx remotion render <id> out/<id>.mov --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png
```

PNG sequence (keeps alpha). Needs `--sequence` and an output folder. A `frame-%04d.png` filename does NOT work:
```bash
npx remotion render <id> out/<id> --sequence --image-format=png --image-sequence-pattern="frame-[frame].[ext]"
```

## Environment notes

- Node is managed by fnm. In the Bash tool, `npx` can fail with an fnm error. Use `./node_modules/.bin/remotion` and `./node_modules/.bin/tsc` instead.
- `.claude/launch.json` has two preview entries: `remotion-studio` (npm on the system PATH) and `remotion-studio-git-bash` (Windows with Node set up only in Git Bash, e.g. fnm). If the first says npm isn't found, use the second.
- Keep every `remotion` / `@remotion/*` package on the same exact version (currently 4.0.547). Upgrade with `npm run upgrade`.
- Trim leading silence on sound effects in `public/sfx/` so they land on the motion.

## Client brand

> Placeholders. Fill these in per client. Until they're filled, keep the neutral starter style.

- **Colors**
  - Primary: `#______`
  - Secondary: `#______`
  - Accent: `#______`
  - Background: `#______`
  - Text: `#______`
- **Fonts**
  - Headings: `________` (Google font name, or file in `public/fonts/`)
  - Body: `________`
  - Weights used: `________`
- **Tone**: `________` (e.g. calm and minimal / bold and energetic / playful). Affects easing, spring bounciness and pacing.
- **Target platforms**: `________` (e.g. YouTube 16:9, Instagram Reels / TikTok 9:16, LinkedIn 1:1, broadcast)
  - Resolutions / fps: `________` (set in `src/config/video.ts`)
  - Delivery format: `________` (MP4 / ProRes 4444 / PNG sequence)
- **Logo / assets**: `________` (paths in `public/images/`)
- **Do / don't**: `________`
