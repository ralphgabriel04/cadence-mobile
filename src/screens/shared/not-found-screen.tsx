import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { usePalette } from "@/theme/tokens";

/**
 * Shown by `app/+not-found.tsx` for any unknown route, e.g. a stale deep link.
 * Same card as the global error mockup (design/final/shared/erreur-globale),
 * minus "Réessayer": retrying a link that does not exist cannot succeed.
 *
 * "/" is the routing entry point, so it sends each user to their own home
 * (or to login) without this screen knowing about roles.
 */
export function NotFoundScreen() {
  const router = useRouter();
  const palette = usePalette();

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 justify-center px-4 pb-14">
        <Card stripe className="items-center px-5 pb-5 pt-[26px]">
          <View
            className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-surface2"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Ionicons name="compass-outline" size={30} color={palette.textSub} />
          </View>
          <Text
            variant="heading"
            accessibilityRole="header"
            className="mb-2 text-center text-[19px]"
          >
            Page introuvable
          </Text>
          <Text className="mb-[22px] max-w-[290px] text-center leading-[21px] text-text-sub">
            Ce lien n&apos;existe pas ou n&apos;est plus valide.
          </Text>
          <Button
            title="Retour à l'accueil"
            className="w-full"
            // replace, not push: going back must not land on the dead link again.
            onPress={() => router.replace("/")}
          />
        </Card>
      </View>
    </SafeAreaView>
  );
}
