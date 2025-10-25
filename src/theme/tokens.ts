import { PlatformColor } from "react-native";

export interface ThemeTokens {
  name: "light" | "dark";
  background: string;
  backgroundAlt: string;
  surface: string;
  surfaceElevated: string;
  translucentSurface: string;
  primaryText: string;
  secondaryText: string;
  mutedText: string;
  accent: string;
  accentSoft: string;
  outline: string;
  shadow: string;
  blurTint: "default" | "light" | "dark";
  gradient: {
    base: string[];
    accent: string[];
  };
}

const systemAccent =
  PlatformColor?.("systemBlueColor")?.toString() ??
  PlatformColor?.("linkColor")?.toString() ??
  "#5E7CE2";

export const DARK_TOKENS: ThemeTokens = {
  name: "dark",
  background: "#05060B",
  backgroundAlt: "#0B0D14",
  surface: "rgba(20, 24, 34, 0.85)",
  surfaceElevated: "rgba(28, 33, 47, 0.9)",
  translucentSurface: "rgba(255, 255, 255, 0.08)",
  primaryText: "rgba(255, 255, 255, 0.96)",
  secondaryText: "rgba(255, 255, 255, 0.72)",
  mutedText: "rgba(255, 255, 255, 0.56)",
  accent: systemAccent ?? "#7AA7FF",
  accentSoft: "rgba(124, 167, 255, 0.35)",
  outline: "rgba(255, 255, 255, 0.12)",
  shadow: "rgba(0, 0, 0, 0.4)",
  blurTint: "dark",
  gradient: {
    base: ["rgba(19, 22, 31, 0.85)", "rgba(5, 6, 11, 0.9)"],
    accent: [
      "rgba(120, 157, 255, 0.22)",
      "rgba(106, 224, 255, 0.08)",
      "rgba(36, 44, 80, 0.35)",
    ],
  },
};

export const LIGHT_TOKENS: ThemeTokens = {
  name: "light",
  background: "#F4F5F9",
  backgroundAlt: "#E9ECF5",
  surface: "rgba(255, 255, 255, 0.75)",
  surfaceElevated: "rgba(255, 255, 255, 0.9)",
  translucentSurface: "rgba(0, 0, 0, 0.04)",
  primaryText: "rgba(24, 30, 45, 0.96)",
  secondaryText: "rgba(24, 30, 45, 0.7)",
  mutedText: "rgba(24, 30, 45, 0.55)",
  accent: systemAccent ?? "#3C6DFF",
  accentSoft: "rgba(60, 109, 255, 0.18)",
  outline: "rgba(24, 30, 45, 0.12)",
  shadow: "rgba(42, 60, 120, 0.18)",
  blurTint: "light",
  gradient: {
    base: ["rgba(255, 255, 255, 0.88)", "rgba(232, 237, 250, 0.94)"],
    accent: [
      "rgba(60, 109, 255, 0.16)",
      "rgba(130, 230, 255, 0.18)",
      "rgba(200, 220, 255, 0.06)",
    ],
  },
};

export const resolveTokens = (mode: "dark" | "light"): ThemeTokens =>
  mode === "dark" ? DARK_TOKENS : LIGHT_TOKENS;
