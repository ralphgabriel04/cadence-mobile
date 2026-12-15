import { useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";

import { SectionLabel } from "@/components/ui/section-label";
import { SettingsGroup, SettingsRow, type IconName } from "@/components/ui/settings-group";
import { TopBar } from "@/components/ui/top-bar";
import { DeleteAccountPanel } from "@/features/account-deletion/delete-account-panel";
import { DELETION_FAILED } from "@/features/account-deletion/deletion-copy";
import {
  THEME_CHOICE_SUPPORTED,
  useThemePreference,
  type ThemePreference,
} from "@/features/theme/theme-preference";
import { useAuth } from "@/providers/auth-provider";

/**
 * Réglages: sub-screen of the profile (pushed, no tab of its own).
 *
 * Reduced version of design/wireframe/athlete/settings: only rows backed by
 * something real are shown. A row that does nothing gets no chevron, so the
 * screen never promises an action it cannot perform. The theme follows the
 * phone unless one is picked here; web has no choice (src/features/theme).
 */
const THEME_OPTIONS: { value: ThemePreference; label: string; icon: IconName }[] = [
  { value: "system", label: "Selon le téléphone", icon: "phone-portrait-outline" },
  { value: "light", label: "Clair", icon: "sunny-outline" },
  { value: "dark", label: "Sombre", icon: "moon-outline" },
];

export function AthleteSettingsScreen() {
  const { user, signOut, deleteAccount } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [theme, setTheme] = useThemePreference();

  const confirmDeletion = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      const { error } = await deleteAccount();
      if (error) setDeleteError(error);
    } catch {
      setDeleteError(DELETION_FAILED);
    } finally {
      setDeleting(false);
    }
  };
  const version = Constants.expoConfig?.version ?? "dev";

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <TopBar title="Réglages" onBack />
      <ScrollView contentContainerClassName="gap-6 px-5 pb-10 pt-1">
        <View className="gap-2.5">
          <SectionLabel>Compte</SectionLabel>
          <SettingsGroup>
            <SettingsRow icon="mail-outline" label="Courriel" value={user?.email ?? "—"} last />
          </SettingsGroup>
        </View>

        <View className="gap-2.5">
          <SectionLabel>Thème</SectionLabel>
          <SettingsGroup>
            {THEME_CHOICE_SUPPORTED ? (
              THEME_OPTIONS.map((option, i) => (
                <SettingsRow
                  key={option.value}
                  icon={option.icon}
                  label={option.label}
                  selected={theme === option.value}
                  onPress={() => setTheme(option.value)}
                  last={i === THEME_OPTIONS.length - 1}
                />
              ))
            ) : (
              <SettingsRow icon="color-palette-outline" label="Thème" value="Selon le navigateur" last />
            )}
          </SettingsGroup>
        </View>

        <View className="gap-2.5">
          <SectionLabel>Préférences</SectionLabel>
          <SettingsGroup>
            <SettingsRow icon="globe-outline" label="Langue" value="Français" last />
          </SettingsGroup>
        </View>

        <View className="gap-2.5">
          <SectionLabel>À propos</SectionLabel>
          <SettingsGroup>
            <SettingsRow icon="information-circle-outline" label="Version" value={version} last />
          </SettingsGroup>
        </View>

        <SettingsGroup>
          <SettingsRow
            icon="log-out-outline"
            label="Se déconnecter"
            danger
            onPress={() => void signOut()}
            last
          />
        </SettingsGroup>

        {confirming ? (
          <DeleteAccountPanel
            busy={deleting}
            error={deleteError}
            onConfirm={() => void confirmDeletion()}
            onCancel={() => {
              setConfirming(false);
              setDeleteError(null);
            }}
          />
        ) : (
          <SettingsGroup>
            <SettingsRow
              icon="trash-outline"
              label="Supprimer mon compte"
              onPress={() => setConfirming(true)}
              last
            />
          </SettingsGroup>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
