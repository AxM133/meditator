import { useMemo } from "react";
import { ColorSchemeName, useColorScheme } from "react-native";

import { resolveTokens, ThemeTokens } from "./tokens";

import { useAppStore } from "@/state/store";

const mapScheme = (scheme: ColorSchemeName): "light" | "dark" =>
  scheme === "dark" ? "dark" : "light";

export const useTheme = (): {
  mode: "light" | "dark";
  isDark: boolean;
  tokens: ThemeTokens;
} => {
  const preference = useAppStore((state) => state.settings.theme);
  const systemMode = useColorScheme();

  const mode = preference === "system" ? mapScheme(systemMode) : mapScheme(preference);

  const tokens = useMemo(() => resolveTokens(mode), [mode]);

  return {
    mode,
    isDark: mode === "dark",
    tokens,
  };
};
