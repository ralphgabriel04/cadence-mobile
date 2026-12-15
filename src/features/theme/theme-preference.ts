import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { colorScheme } from "nativewind";

/**
 * Theme picked in Réglages. "system" follows the phone, the default.
 *
 * Stored on the device only (SecureStore is the storage the app already ships;
 * the value is not a secret). Applied through NativeWind's colorScheme.set(),
 * which overrides React Native's Appearance, so the CSS variables of
 * global.css, usePalette() and the status bar all follow it.
 *
 * Not offered on web: with darkMode "media" NativeWind cannot force a scheme
 * there (it throws), so the browser setting decides.
 */
export type ThemePreference = "system" | "light" | "dark";

export const THEME_PREFERENCE_KEY = "cadence.theme";

export const THEME_CHOICE_SUPPORTED = Platform.OS !== "web";

function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

/** Saved choice, or "system" when none is saved or storage fails. */
export async function loadThemePreference(): Promise<ThemePreference> {
  if (!THEME_CHOICE_SUPPORTED) return "system";
  try {
    const value = await SecureStore.getItemAsync(THEME_PREFERENCE_KEY);
    return isThemePreference(value) ? value : "system";
  } catch {
    return "system";
  }
}

export async function saveThemePreference(preference: ThemePreference): Promise<void> {
  if (!THEME_CHOICE_SUPPORTED) return;
  await SecureStore.setItemAsync(THEME_PREFERENCE_KEY, preference);
}

export function applyThemePreference(preference: ThemePreference): void {
  if (!THEME_CHOICE_SUPPORTED) return;
  colorScheme.set(preference);
}

/** Current choice for the Réglages screen; choosing applies and saves it. */
export function useThemePreference(): [ThemePreference, (next: ThemePreference) => void] {
  const [preference, setPreference] = useState<ThemePreference>("system");

  useEffect(() => {
    let alive = true;
    void loadThemePreference().then((saved) => {
      if (alive) setPreference(saved);
    });
    return () => {
      alive = false;
    };
  }, []);

  const choose = useCallback((next: ThemePreference) => {
    setPreference(next);
    applyThemePreference(next);
    // A failed save only means the choice is not remembered next launch.
    void saveThemePreference(next).catch(() => undefined);
  }, []);

  return [preference, choose];
}

/**
 * Applies the saved choice once at launch. Returns true when done, so the root
 * layout can keep the splash up and avoid a flash of the wrong theme.
 */
export function useApplySavedTheme(): boolean {
  const [ready, setReady] = useState(!THEME_CHOICE_SUPPORTED);

  useEffect(() => {
    if (!THEME_CHOICE_SUPPORTED) return;
    let alive = true;
    void loadThemePreference()
      .then(applyThemePreference)
      .catch(() => undefined)
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  return ready;
}
