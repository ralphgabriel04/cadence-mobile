import { Pressable, View, type ViewProps } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { usePalette } from "@/theme/tokens";
import { Text } from "./text";

type RefreshErrorBannerProps = ViewProps & {
  onRetry: () => void;
};

/**
 * Light error for a failed refresh: the content the screen already shows stays
 * on screen below it, instead of being replaced by a full-screen error. The
 * full-screen error is for a first load, when there is nothing to keep.
 *
 * A banner rather than a toast: it stays until the next successful refresh, so
 * an athlete who looked away still learns the data may be out of date.
 */
export function RefreshErrorBanner({ onRetry, className = "", ...props }: RefreshErrorBannerProps) {
  const palette = usePalette();

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className={`flex-row items-center gap-3 rounded-card border border-border bg-surface2 py-2 pl-4 pr-2 ${className}`}
      {...props}
    >
      <Ionicons name="cloud-offline-outline" size={18} color={palette.textSub} />
      <View className="flex-1">
        <Text weight="semibold" className="text-[13px]">
          Actualisation impossible
        </Text>
        <Text variant="caption">Ce que tu vois n&apos;est peut-être pas à jour.</Text>
      </View>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        hitSlop={8}
        className="min-h-[44px] justify-center px-3"
      >
        <Text weight="bold" className="text-[13px] text-accent">
          Réessayer
        </Text>
      </Pressable>
    </View>
  );
}
