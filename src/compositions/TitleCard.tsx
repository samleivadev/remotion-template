import React from "react";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from "remotion";
import { fontFamily } from "../lib/fonts";
import { clamp, useEnterExit, useTiming, useUnit } from "../lib/motion";

export const titleCardSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  textColor: zColor(),
  backgroundColor: zColor(),
  accentColor: zColor(),
  playSound: z.boolean(),
});

export type TitleCardProps = z.infer<typeof titleCardSchema>;

export const TitleCard: React.FC<TitleCardProps> = ({
  title,
  subtitle,
  textColor,
  backgroundColor,
  accentColor,
  playSound,
}) => {
  const u = useUnit();
  const t = useTiming();

  // Staggered enters; exits are staggered in reverse so the subtitle leaves first.
  const line = useEnterExit({ delay: 0, enter: 0.7, exit: 0.4 });
  const head = useEnterExit({ delay: 0.15, enter: 0.9, exit: 0.45, exitEndsBefore: 0.05 });
  const sub = useEnterExit({ delay: 0.35, enter: 0.9, exit: 0.4, exitEndsBefore: 0.15 });

  // Rises into place on enter, keeps rising as it leaves.
  const rise = (p: { enter: number; exit: number }) =>
    interpolate(p.enter, [0, 1], [u(40), 0], clamp) -
    interpolate(p.exit, [0, 1], [0, u(30)], clamp);

  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        justifyContent: "center",
        alignItems: "center",
        fontFamily,
        color: textColor,
      }}
    >
      {/* Sound effect example: starts 0.1s in and plays for the file's length.
          Trim leading silence from SFX files so they land on the motion. */}
      {playSound ? (
        <Sequence from={t(0.1)} layout="none" name="SFX: whoosh">
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.6} />
        </Sequence>
      ) : null}

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: u(24) }}>
        <div
          style={{
            fontSize: u(120),
            fontWeight: 700,
            letterSpacing: "-0.02em",
            opacity: head.presence,
            transform: `translateY(${rise(head)}px)`,
          }}
        >
          {title}
        </div>
        <div
          style={{
            height: u(4),
            width: u(160),
            backgroundColor: accentColor,
            transform: `scaleX(${line.presence})`,
          }}
        />
        <div
          style={{
            fontSize: u(44),
            fontWeight: 400,
            opacity: sub.presence * 0.8,
            transform: `translateY(${rise(sub)}px)`,
          }}
        >
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};
