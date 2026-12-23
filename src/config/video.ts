/**
 * Shared canvas settings — the ONE place to change resolution and frame rate.
 *
 * Switch to 4K / 60fps by changing the two lines below, e.g.:
 *   export const RESOLUTION = PRESETS.uhd;
 *   export const FPS = 60;
 *
 * All starter compositions express timing in seconds (see `seconds()` and
 * `useTiming()`) and sizes relative to a 1080p design grid (see `useUnit()`),
 * so they keep the same look and speed at any resolution / fps.
 */

export const PRESETS = {
  hd: { width: 1920, height: 1080 },
  uhd: { width: 3840, height: 2160 },
  vertical: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
} as const;

export const RESOLUTION = PRESETS.hd;
export const FPS = 30;

export const VIDEO = { ...RESOLUTION, fps: FPS } as const;

/** Convert seconds to a whole number of frames at the project fps. */
export const seconds = (s: number, fps: number = FPS) => Math.round(s * fps);

/**
 * Title-safe / action-safe margins as a fraction of each dimension.
 * Keep text inside TITLE_SAFE; keep important motion inside ACTION_SAFE.
 */
export const TITLE_SAFE = 0.1; // 10% inset each side (80% safe area)
export const ACTION_SAFE = 0.05; // 5% inset each side (90% safe area)
