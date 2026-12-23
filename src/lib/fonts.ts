import { loadFont } from "@remotion/google-fonts/Inter";

// Loads Inter from Google Fonts. Remotion waits for it before rendering frames.
// Swap "Inter" for any font in @remotion/google-fonts (e.g. "/Montserrat").
// For a local font file, put it in public/fonts and use @remotion/fonts.
export const { fontFamily } = loadFont("normal", {
  weights: ["400", "600", "700"],
  subsets: ["latin"],
});
