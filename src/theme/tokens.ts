import { useColorScheme } from "nativewind";

/**
 * Hex mirror of the CSS variables in global.css, for the handful of props that
 * take a raw colour instead of a className: tab bar options, ActivityIndicator,
 * RefreshControl, placeholderTextColor, icon colours.
 *
 * Duplicated on purpose: NativeWind has no API to read a resolved var() from
 * JS. Keep both files in sync when a token changes.
 *
 * Crépuscule palette in two modes. `accent` is amber as text or stroke (brown in
 * light mode); a filled amber surface uses the btn-primary-bg class instead.
 */
export const palette = {
  light: {
    bg: "#f5f6fc",
    surface: "#ffffff",
    surface2: "#eceef8",
    border: "#dfe2f0",
    text: "#12152a",
    textSub: "#545a7a",
    textMuted: "#646a8c",
    accent: "#8f5300",
    accentDim: "#fff2de",
    progress: "#3f52c8",
    progressDim: "#eceefa",
    progressText: "#ffffff",
    btnPrimaryText: "#1c1205",
    success: "#047857",
    error: "#c62828",
  },
  dark: {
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
  },
} as const;

export type Palette = Record<keyof (typeof palette)["light"], string>;

/** Palette of the scheme in effect: the phone's, or the one picked in Réglages. */
export function usePalette(): Palette {
  const { colorScheme } = useColorScheme();
  return colorScheme === "dark" ? palette.dark : palette.light;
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
