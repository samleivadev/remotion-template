import React from "react";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../lib/fonts";
import { clamp, useSafeArea, useUnit } from "../lib/motion";

export const kineticTextSchema = z.object({
  text: z.string(),
  textColor: zColor(),
  backgroundColor: zColor(),
  /** Seconds between each word's entrance (and exit). */
  stagger: z.number().min(0).max(1).step(0.01),
});

export type KineticTextProps = z.infer<typeof kineticTextSchema>;

export const KineticText: React.FC<KineticTextProps> = ({
  text,
  textColor,
  backgroundColor,
  stagger,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const u = useUnit();
  const safe = useSafeArea();

  const words = text.split(/\s+/).filter(Boolean);
  const staggerFrames = Math.round(stagger * fps);
  const exitLen = Math.round(0.4 * fps);
  // Words exit in the same order they entered; the last one finishes on the final frame.
  const lastExitEnd = durationInFrames - 1;

  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        justifyContent: "center",
        alignItems: "center",
        padding: `${safe.title.y}px ${safe.title.x}px`,
        fontFamily,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: "0.28em",
          rowGap: "0.1em",
          fontSize: u(110),
          fontWeight: 700,
          letterSpacing: "-0.02em",
          color: textColor,
          textAlign: "center",
        }}
      >
        {words.map((word, i) => {
          const enter = spring({
            frame: frame - i * staggerFrames,
            fps,
            config: { damping: 14, stiffness: 120, mass: 0.6 },
          });
          const exitEnd = lastExitEnd - (words.length - 1 - i) * staggerFrames;
          const exit = interpolate(frame, [exitEnd - exitLen, exitEnd], [0, 1], {
            ...clamp,
            easing: Easing.in(Easing.cubic),
          });
          const y = interpolate(enter, [0, 1], [60, 0]) - exit * 60;
          return (
            <span
              key={`${word}-${i}`}
              style={{ overflow: "hidden", display: "inline-block", padding: "0 0.02em" }}
            >
              <span
                style={{
                  display: "inline-block",
                  transform: `translateY(${y}%)`,
                  opacity: Math.min(1, enter) * (1 - exit),
                }}
              >
                {word}
              </span>
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
