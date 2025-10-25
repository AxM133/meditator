import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

import { useAppStore } from "@/state/store";

export const useReducedMotion = () => {
  const reduceMotionSetting = useAppStore((state) => state.settings.reduceMotion);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => setPrefersReducedMotion(value))
      .catch(() => {
        setPrefersReducedMotion(false);
      });

    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (value) => setPrefersReducedMotion(Boolean(value)),
    );
    return () => {
      subscription.remove();
    };
  }, []);

  return reduceMotionSetting || prefersReducedMotion;
};
