import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ACTION_SAFE, TITLE_SAFE } from "../config/video";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** px on a 1080p design grid → px at the actual composition size. */
export const useUnit = () => {
  const { width, height } = useVideoConfig();
  const k = Math.min(width, height) / 1080;
  return (px: number) => px * k;
};

/** Seconds → frames at the composition's fps. */
export const useTiming = () => {
  const { fps } = useVideoConfig();
  return (s: number) => Math.round(s * fps);
};

/** Safe-area insets in px for the current composition. */
export const useSafeArea = () => {
  const { width, height } = useVideoConfig();
  return {
    title: { x: width * TITLE_SAFE, y: height * TITLE_SAFE },
    action: { x: width * ACTION_SAFE, y: height * ACTION_SAFE },
  };
};

type EnterExitOptions = {
  /** Seconds after the start before this element enters. */
  delay?: number;
  /** Length of the enter animation in seconds. */
  enter?: number;
  /** Length of the exit animation in seconds. */
  exit?: number;
  /** Seconds before the composition end that the exit should FINISH. */
  exitEndsBefore?: number;
};

/**
 * Returns two 0→1 progress values for an element:
 *  - `enter`: springs from 0 to 1 starting at `delay`
 *  - `exit`:  eases from 0 to 1 and reaches 1 on the last frame (minus `exitEndsBefore`)
 *  - `presence`: enter × (1 - exit) — handy for opacity
 *
 * Because exit always completes by the final frame, nothing is left on screen
 * when the clip ends — no pops or hard cuts.
 */
export const useEnterExit = ({
  delay = 0,
  enter = 0.8,
  exit = 0.5,
  exitEndsBefore = 0,
}: EnterExitOptions = {}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enterProgress = spring({
    frame: frame - Math.round(delay * fps),
    fps,
    config: { damping: 200 },
    durationInFrames: Math.max(1, Math.round(enter * fps)),
  });

  const exitEnd = durationInFrames - 1 - Math.round(exitEndsBefore * fps);
  const exitStart = exitEnd - Math.max(1, Math.round(exit * fps));
  const exitProgress = interpolate(frame, [exitStart, exitEnd], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });

  return {
    enter: enterProgress,
    exit: exitProgress,
    presence: enterProgress * (1 - exitProgress),
  };
};

export { clamp };
