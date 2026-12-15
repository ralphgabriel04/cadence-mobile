/**
 * Hex mirror of the CSS variables in global.css, for the handful of props that
 * take a raw colour instead of a className: tab bar options, ActivityIndicator,
 * RefreshControl, placeholderTextColor, icon colours.
 *
 * Duplicated on purpose: NativeWind has no API to read a resolved var() from
 * JS. Keep both files in sync when a token changes.
 *
 * Crépuscule is the only theme: the app is always dark (app.json
 * userInterfaceStyle), so there is no light variant to pick from.
 */
export const palette = {
  bg: "#0c0e1c",
  surface: "#151829",
  surface2: "#1d2136",
  border: "#2a3050",
  text: "#eef0fb",
  textSub: "#a0a6c6",
  textMuted: "#8c93b6",
  accent: "#ffb547",
  accentDim: "#362e2d",
  progress: "#9db0ff",
  progressDim: "#292f49",
  progressText: "#0d1230",
  btnPrimaryText: "#1c1205",
  success: "#34d399",
  error: "#ef4444",
} as const;

export type Palette = Record<keyof typeof palette, string>;

/** Kept as a hook so a second theme can come back without touching callers. */
export function usePalette(): Palette {
  return palette;
}

/** Font family names as registered by useFonts() in app/_layout.tsx. */
export const fonts = {
  sans: "DMSans_400Regular",
  sansMedium: "DMSans_500Medium",
  sansSemibold: "DMSans_600SemiBold",
  sansBold: "DMSans_700Bold",
  mono: "DMMono_400Regular",
  monoMedium: "DMMono_500Medium",
} as const;
