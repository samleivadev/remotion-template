import React from "react";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { AbsoluteFill, interpolate } from "remotion";
import { fontFamily } from "../lib/fonts";
import { clamp, useEnterExit, useSafeArea, useUnit } from "../lib/motion";

export const lowerThirdSchema = z.object({
  name: z.string(),
  role: z.string(),
  textColor: zColor(),
  barColor: zColor(),
  panelColor: zColor(),
});

export type LowerThirdProps = z.infer<typeof lowerThirdSchema>;

/** Renders on a transparent background, so it exports with alpha by default. */
export const LowerThird: React.FC<LowerThirdProps> = ({
  name,
  role,
  textColor,
  barColor,
  panelColor,
}) => {
  const u = useUnit();
  const safe = useSafeArea();

  // Enter order: bar, panel, name, role. Exit order is reversed.
  const bar = useEnterExit({ delay: 0, enter: 0.6, exit: 0.4 });
  const panel = useEnterExit({ delay: 0.1, enter: 0.7, exit: 0.4, exitEndsBefore: 0.1 });
  const nameIn = useEnterExit({ delay: 0.25, enter: 0.7, exit: 0.35, exitEndsBefore: 0.2 });
  const roleIn = useEnterExit({ delay: 0.4, enter: 0.7, exit: 0.35, exitEndsBefore: 0.25 });

  // Text slides up from behind a mask on enter and drops back down on exit.
  const maskSlide = (p: { enter: number; exit: number }) =>
    interpolate(p.enter, [0, 1], [110, 0], clamp) + interpolate(p.exit, [0, 1], [0, 110], clamp);

  return (
    <AbsoluteFill style={{ fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: safe.title.x,
          bottom: safe.title.y,
          display: "flex",
          alignItems: "stretch",
        }}
      >
        <div
          style={{
            width: u(8),
            backgroundColor: barColor,
            transformOrigin: "bottom",
            transform: `scaleY(${bar.presence})`,
          }}
        />
        <div
          style={{
            backgroundColor: panelColor,
            padding: `${u(20)}px ${u(32)}px`,
            color: textColor,
            transformOrigin: "left",
            transform: `scaleX(${panel.enter})`,
            opacity: 1 - panel.exit,
          }}
        >
          <div style={{ overflow: "hidden" }}>
            <div
              style={{
                fontSize: u(56),
                fontWeight: 700,
                lineHeight: 1.15,
                transform: `translateY(${maskSlide(nameIn)}%)`,
              }}
            >
              {name}
            </div>
          </div>
          <div style={{ overflow: "hidden" }}>
            <div
              style={{
                fontSize: u(32),
                fontWeight: 400,
                lineHeight: 1.3,
                opacity: 0.8,
                transform: `translateY(${maskSlide(roleIn)}%)`,
              }}
            >
              {role}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
