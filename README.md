# Remotion motion-graphics template

A neutral starting point for making animated graphics in React with [Remotion](https://www.remotion.dev)
and exporting them to any video editor (Premiere, Resolve, Final Cut, After Effects, CapCut…).
The look is deliberately plain: Inter, off-white on near-black. Restyle it however you like.

```
remotion.config.ts        CLI defaults (overwrite output, image format)
src/
  index.ts                entry point (registerRoot)
  Root.tsx                registers every composition (id, size, fps, duration, schema, defaultProps)
  config/video.ts         ← resolution, fps, safe-area margins. Change them here.
  lib/motion.ts           helpers: useEnterExit, useUnit, useTiming, useSafeArea
  lib/fonts.ts            Google font loading (@remotion/google-fonts)
  compositions/           one file per graphic
    TitleCard.tsx         full-frame title, includes a sound-effect example
    LowerThird.tsx        name/role strap, transparent background
    KineticText.tsx       word-by-word text
    OverlayBadge.tsx      badge on a transparent background (alpha demo)
public/                   static assets: fonts/, images/, sfx/ (use staticFile("sfx/x.wav"))
out/                      renders go here (git-ignored)
```

## Preview

```bash
npm install        # first time only
npm run studio     # opens Remotion Studio at http://localhost:3000
```

In the Studio, pick a composition on the left. The **Props** panel on the right is generated from
each composition's zod schema. Edit text, colors and numbers live. Studio saves each change to
`defaultProps` in `src/Root.tsx` when you leave the field. For transparent compositions, toggle the
checkerboard in the toolbar to see the alpha.

## Change resolution / frame rate

Edit two lines in [`src/config/video.ts`](src/config/video.ts):

```ts
export const RESOLUTION = PRESETS.uhd; // hd | uhd | vertical | square
export const FPS = 60;
```

The starters time their motion in **seconds**, not frames, and size things on a **1080p grid**
via `useUnit()`, so they look and move the same at 4K / 60fps. You can also override one
composition by passing its own `width`/`height`/`fps` in `Root.tsx`, or for a single render with
`--width`, `--height` or `--scale=2`.

## Add a new graphic

1. **Create** `src/compositions/MyGraphic.tsx`:

   ```tsx
   import { z } from "zod";
   import { zColor } from "@remotion/zod-types";
   import { AbsoluteFill } from "remotion";
   import { useEnterExit, useUnit } from "../lib/motion";
   import { fontFamily } from "../lib/fonts";

   export const myGraphicSchema = z.object({
     text: z.string(),
     color: zColor(),
   });
   export type MyGraphicProps = z.infer<typeof myGraphicSchema>;

   export const MyGraphic: React.FC<MyGraphicProps> = ({ text, color }) => {
     const u = useUnit();
     const { presence } = useEnterExit({ enter: 0.6, exit: 0.4 }); // full enter AND exit
     return (
       <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
         <div style={{ fontFamily, color, fontSize: u(96), opacity: presence }}>{text}</div>
       </AbsoluteFill>
     );
   };
   ```

2. **Register** it in `src/Root.tsx` with an id, size/fps, duration, schema and defaultProps:

   ```tsx
   <Composition
     {...VIDEO}                          // width, height, fps from config/video.ts (keep it first)
     id="MyGraphic"
     component={MyGraphic}
     schema={myGraphicSchema}
     defaultProps={{ text: "Hello", color: "#f5f5f5" }}
     durationInFrames={seconds(4)}
     // calculateMetadata={transparentDefaults}  // add this if it has no background
   />
   ```

   Keep `{...VIDEO}` before `id`, and write `defaultProps` inline rather than importing them.
   Otherwise the Studio can't save edits from the Props panel.

3. It appears in the Studio automatically. Render it with the commands below.

### Animation building blocks

- `useCurrentFrame()`: the current frame number; everything is a function of it.
- `interpolate(frame, [in0, in1], [out0, out1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })`
- `spring({ frame, fps, config: { damping: 200 } })`: physically based 0→1 (lower damping = bouncier)
- `useEnterExit()` in `lib/motion.ts` combines the two: a spring enter plus an eased exit that **finishes on
  the last frame**, so the clip always ends clean.

## Render / export

PowerShell users: put each command on one line (drop the trailing `\`).

**MP4 (H.264)**: for full-frame graphics:

```bash
npx remotion render <id> out/<id>.mp4 --codec=h264 --crf=18
```

**Transparent (ProRes 4444 with alpha)**: for overlays (LowerThird, OverlayBadge):

```bash
npx remotion render <id> out/<id>.mov --codec=prores \
  --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png
```

> `LowerThird` and `OverlayBadge` already have these as their defaults (via `calculateMetadata` in
> `Root.tsx`), so `npx remotion render LowerThird` alone also gives you an alpha `.mov`.
> The alpha only survives with ProRes 4444 (or PNG). H.264 MP4 has **no** alpha channel.

**PNG sequence**: one PNG per frame (keeps alpha too):

```bash
npx remotion render <id> out/<id> --sequence --image-format=png \
  --image-sequence-pattern="frame-[frame].[ext]"
```

> Remotion needs `--sequence` and an output **folder**. A `frame-%04d.png` style filename
> does not work: it gets treated as a video file and fails. The frame number is zero-padded to
> the length of the clip (e.g. `frame-000.png` … `frame-119.png`).

**Single still** (handy for thumbnails or checking a frame):

```bash
npx remotion still <id> out/<id>.png --frame=60
```

Other useful flags: `--props='{"title":"Hello"}'` or `--props=./my-props.json` to render
different text without editing code, `--frames=0-59` for a range, and `--scale=2` to double the
resolution.

**In your editor:** drop the `.mov` above your footage. It keys out automatically because of the
alpha channel. Import PNG sequences as an "image sequence" and set the frame rate to match.

## Fonts

`src/lib/fonts.ts` loads **Inter** from Google Fonts via `@remotion/google-fonts`, and
Remotion waits for it before rendering frames. To switch, change the import, e.g.
`@remotion/google-fonts/Montserrat`. For a font file you own, put it in `public/fonts/` and load it
with [`@remotion/fonts`](https://www.remotion.dev/docs/fonts-api/load-font).

## Sound effects

`TitleCard.tsx` shows the pattern. Wrap `<Audio>` in a `<Sequence>` to choose when it starts:

```tsx
<Sequence from={t(0.1)} layout="none">
  <Audio src={staticFile("sfx/whoosh.wav")} volume={0.6} />
</Sequence>
```

Put audio files in `public/sfx/`. The included `whoosh.wav` is a placeholder synthesized noise
sweep. Replace it with your own. Audio is included in MP4/ProRes renders. Use `--muted` to drop it.

## Tips

- **Keep text in the title-safe area.** `useSafeArea().title` gives you a 10% inset on each
  side, and the starters already position text inside it. Keep important motion inside the
  5% action-safe area.
- **Always give animations a full enter and exit.** Nothing should be on screen on frame 0 or on
  the last frame, so the clip can be cut anywhere in an editor without popping. Check the
  first and last frames in the Studio timeline before you render.
- **Trim leading silence on sound effects** so the hit lands exactly where you place the
  `<Sequence>`. Even 50 ms of silence reads as "late".
- Time things in seconds (`useTiming()` / `seconds()`), not raw frame counts, so changing fps
  doesn't change speed.
- Size things with `useUnit()(px)` (on a 1080p grid) so 4K renders scale cleanly.
- Use `extrapolateLeft/Right: "clamp"` on `interpolate` unless you want values to overshoot.
- `npm run typecheck` catches prop/schema mistakes before a long render.
- Upgrade Remotion with `npm run upgrade`. Keep all `remotion` / `@remotion/*` packages on the same
  exact version.
