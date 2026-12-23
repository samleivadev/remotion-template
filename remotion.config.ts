// CLI/Studio defaults. Per-composition render defaults (e.g. the transparent
// ProRes settings for overlays) live in src/Root.tsx via calculateMetadata.
// Docs: https://www.remotion.dev/docs/config
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg"); // overridden to png for transparent compositions
Config.setOverwriteOutput(true);
