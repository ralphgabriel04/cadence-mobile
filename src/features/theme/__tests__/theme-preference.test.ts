import * as SecureStore from "expo-secure-store";
import { colorScheme } from "nativewind";

import {
  THEME_PREFERENCE_KEY,
  applyThemePreference,
  loadThemePreference,
  saveThemePreference,
} from "../theme-preference";

const getItem = SecureStore.getItemAsync as jest.Mock;
const setItem = SecureStore.setItemAsync as jest.Mock;

describe("theme preference", () => {
  beforeEach(() => jest.clearAllMocks());

  it("follows the phone when nothing is saved", async () => {
    getItem.mockResolvedValue(null);
    await expect(loadThemePreference()).resolves.toBe("system");
  });

  it("returns the saved choice", async () => {
    getItem.mockResolvedValue("light");
    await expect(loadThemePreference()).resolves.toBe("light");
    expect(getItem).toHaveBeenCalledWith(THEME_PREFERENCE_KEY);
  });

  it("ignores an unknown stored value", async () => {
    getItem.mockResolvedValue("sepia");
    await expect(loadThemePreference()).resolves.toBe("system");
  });

  it("falls back to the phone when storage fails", async () => {
    getItem.mockRejectedValue(new Error("keychain locked"));
    await expect(loadThemePreference()).resolves.toBe("system");
  });

  it("saves and applies a choice", async () => {
    await saveThemePreference("dark");
    applyThemePreference("dark");
    expect(setItem).toHaveBeenCalledWith(THEME_PREFERENCE_KEY, "dark");
    expect(colorScheme.set).toHaveBeenCalledWith("dark");
  });
});
