import React from "react";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../lib/fonts";
import { clamp, useEnterExit, useSafeArea, useUnit } from "../lib/motion";

export const overlayBadgeSchema = z.object({
  label: z.string(),
  position: z.enum(["top-left", "top-right", "bottom-left", "bottom-right"]),
  textColor: zColor(),
  badgeColor: zColor(),
  dotColor: zColor(),
});

export type OverlayBadgeProps = z.infer<typeof overlayBadgeSchema>;

/**
 * Transparent-background demo. There is deliberately NO background fill:
 * Studio shows a checkerboard (toggle it in the toolbar), and the ProRes 4444
 * and PNG exports keep a real alpha channel.
 */
export const OverlayBadge: React.FC<OverlayBadgeProps> = ({
  label,
  position,
  textColor,
  badgeColor,
  dotColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useUnit();
  const safe = useSafeArea();

  const badge = useEnterExit({ enter: 0.6, exit: 0.35 });
  // A slightly bouncy spring for the pop-in, layered on the smooth presence curve.
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 160, mass: 0.7 } });
  const scale =
    interpolate(pop, [0, 1], [0.6, 1]) * interpolate(badge.exit, [0, 1], [1, 0.8], clamp);

  // Gentle pulse on the dot while the badge is on screen.
  const pulse = 0.55 + 0.45 * Math.cos((frame / fps) * Math.PI * 2);

  const [vertical, horizontal] = position.split("-") as ["top" | "bottom", "left" | "right"];

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          [vertical]: safe.title.y,
          [horizontal]: safe.title.x,
          display: "flex",
          alignItems: "center",
          gap: u(14),
          padding: `${u(14)}px ${u(28)}px`,
          borderRadius: u(999),
          backgroundColor: badgeColor,
          color: textColor,
          fontFamily,
          fontSize: u(36),
          fontWeight: 600,
          letterSpacing: "0.08em",
          opacity: badge.presence,
          transform: `scale(${scale})`,
          transformOrigin: `${vertical} ${horizontal}`,
        }}
      >
        <div
          style={{
            width: u(14),
            height: u(14),
            borderRadius: "50%",
            backgroundColor: dotColor,
            opacity: pulse,
          }}
        />
        {label}
      </div>
    </AbsoluteFill>
  );
};
