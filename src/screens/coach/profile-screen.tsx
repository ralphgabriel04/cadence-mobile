import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Card } from "@/components/ui/card";

export function CoachProfileScreen() {
  const { profile, user, signOut } = useAuth();

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-6 py-8">
        <Text variant="heading" className="mb-6">
          Profil
        </Text>

        <Card className="mb-6">
          {profile?.first_name || profile?.last_name ? (
            <Text variant="body" className="font-semibold mb-1">
              {profile.first_name} {profile.last_name}
            </Text>
          ) : null}
          <Text variant="caption">{user?.email}</Text>
          <View className={`mt-3 self-start rounded-full px-3 py-1 ${
            profile?.role === "coach"
              ? "bg-accent-dim"
              : "bg-progress-dim"
          }`}>
            <Text className={`text-sm font-medium ${
              profile?.role === "coach"
                ? "text-accent"
                : "text-progress"
            }`}>
              {profile?.role === "coach" ? "Coach" : "Athlète"}
            </Text>
          </View>
        </Card>

        <Button
          title="Se déconnecter"
          variant="danger"
          onPress={signOut}
        />
      </View>
    </SafeAreaView>
  );
}
