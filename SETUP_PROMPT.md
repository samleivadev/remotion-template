Set up a new motion-graphics project using Remotion (React-based programmatic video) so

I can design animated graphics and export them into any video editor. Keep the visual

design simple and neutral. I want a clean, working starting point I can take in my own

direction, NOT a finished style.

1\. SCAFFOLD Initialize a Remotion + TypeScript project in the current folder

(latest Remotion). Install and verify it runs.

2\. CANVAS Put shared video settings in one place: default 1920x1080 at 30fps, but

make resolution and fps trivial to change (I may switch to 4K / 60fps).

3\. STRUCTURE src/Root.tsx (registers compositions), src/compositions/ (one file

per graphic), public/ (fonts, images, audio), out/ (renders).

4\. STARTER COMPOSITIONS (keep them minimal, I'll design my own look). Four examples,

each with a clean enter AND exit so nothing pops or cuts mid-animation, using

useCurrentFrame, interpolate, spring and Easing:

a) Title card b) Lower third c) Kinetic text d) Transparent overlay demo (badge on

a TRANSPARENT background). Give each a zod schema + defaultProps so I can edit it live.

5\. TRANSPARENCY + EXPORT Overlays must render with a real alpha channel. Put these

commands in the README:

\- MP4: npx remotion render <id> out/<id>.mp4 --codec=h264 --crf=18

\- Transparent: npx remotion render <id> out/<id>.mov --codec=prores \\

\--prores-profile=4444 --pixel-format=yuva444p10le --image-format=png

\- PNG sequence: npx remotion render <id> out/<id>/frame-%04d.png --image-format=png

Add an npm "studio" script for the live preview.

6\. README Explain: how to preview (npm run studio); how to add a new graphic

(component + register in Root.tsx with id, fps/size, zod schema, defaultProps); the

render commands; and tips (keep text in the title-safe area; always give animations a

full enter and exit; trim leading silence on sound effects).

7\. NICE TO HAVE Load a Google font via @remotion/google-fonts; show how to add a

sound effect with <Audio src={staticFile("...")} /> inside a <Sequence>.

When done, launch the Studio and summarize what you built and the commands I'll use most.

