import { useFonts } from "expo-font";
import { SplashScreen, Stack } from "expo-router";
import { useEffect } from "react";
import { StatusBar, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { useAppStore } from "@/state/store";
import { useTheme } from "@/theme/useTheme";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const { tokens, isDark } = useTheme();
  const hydrateCompleted = useAppStore((state) => state.hydrateCompleted);
  const [fontsLoaded] = useFonts({
    Atkinson: require("../../assets/fonts/Atkinson-Regular.ttf"),
    "Atkinson-Bold": require("../../assets/fonts/Atkinson-SemiBold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded && hydrateCompleted) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsLoaded, hydrateCompleted]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <View style={{ flex: 1, backgroundColor: tokens.background }}>
          <StatusBar barStyle={isDark ? "light-content" : "dark-content"} translucent />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: "fade",
            }}
          />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
