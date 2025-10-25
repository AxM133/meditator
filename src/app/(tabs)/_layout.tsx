import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { useTheme } from "@/theme/useTheme";

export default function TabsLayout() {
  const { tokens, isDark } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: tokens.surface,
          borderTopColor: tokens.outline,
          position: "absolute",
          marginHorizontal: 24,
          marginBottom: 18,
          paddingVertical: 10,
          borderRadius: 20,
          height: 70,
        },
        tabBarActiveTintColor: tokens.primaryText,
        tabBarInactiveTintColor: tokens.mutedText,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name={isDark ? "moon" : "sunny"} size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
