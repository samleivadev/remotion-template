import React from "react";
import { Composition, Folder } from "remotion";
import { VIDEO, seconds } from "./config/video";
import { TitleCard, titleCardSchema } from "./compositions/TitleCard";
import { LowerThird, lowerThirdSchema } from "./compositions/LowerThird";
import { KineticText, kineticTextSchema } from "./compositions/KineticText";
import { OverlayBadge, overlayBadgeSchema } from "./compositions/OverlayBadge";

/**
 * Render defaults for compositions with a transparent background.
 * With these, `npx remotion render <id>` (no extra flags) outputs a ProRes 4444
 * .mov with a real alpha channel. Flags passed on the CLI still win.
 */
const transparentDefaults = () =>
  ({
    defaultCodec: "prores",
    defaultProResProfile: "4444",
    defaultPixelFormat: "yuva444p10le",
    defaultVideoImageFormat: "png",
  }) as const;

/**
 * Two rules let Remotion Studio save edits from its props panel:
 *  - keep defaultProps written inline here, not imported from another file
 *  - put {...VIDEO} first, before id
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Full-frame">
        <Composition
          {...VIDEO}
          id="TitleCard"
          component={TitleCard}
          schema={titleCardSchema}
          defaultProps={{
            title: "Title Card",
            subtitle: "A simple starting point",
            textColor: "#f5f5f5",
            backgroundColor: "#111111",
            accentColor: "#f5f5f5",
            playSound: true,
          }}
          durationInFrames={seconds(4)}
        />
        <Composition
          {...VIDEO}
          id="KineticText"
          component={KineticText}
          schema={kineticTextSchema}
          defaultProps={{
            text: "Words arrive one by one",
            textColor: "#f5f5f5",
            backgroundColor: "#111111",
            stagger: 0.12,
          }}
          durationInFrames={seconds(4)}
        />
      </Folder>

      <Folder name="Transparent">
        <Composition
          {...VIDEO}
          id="LowerThird"
          component={LowerThird}
          schema={lowerThirdSchema}
          defaultProps={{
            name: "Your Name",
            role: "Role or description",
            textColor: "#f5f5f5",
            barColor: "#f5f5f5",
            panelColor: "rgba(17, 17, 17, 0.85)",
          }}
          durationInFrames={seconds(5)}
          calculateMetadata={transparentDefaults}
        />
        <Composition
          {...VIDEO}
          id="OverlayBadge"
          component={OverlayBadge}
          schema={overlayBadgeSchema}
          defaultProps={{
            label: "NEW",
            position: "top-right",
            textColor: "#111111",
            badgeColor: "#f5f5f5",
            dotColor: "#111111",
          }}
          durationInFrames={seconds(3)}
          calculateMetadata={transparentDefaults}
        />
      </Folder>
    </>
  );
};
