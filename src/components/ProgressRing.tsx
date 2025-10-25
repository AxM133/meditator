import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, G } from "react-native-svg";

import { useTheme } from "@/theme/useTheme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ProgressRingProps {
  size?: number;
  strokeWidth?: number;
  progress: number;
  phaseProgress?: number;
}

export const ProgressRing = ({
  size = 220,
  strokeWidth = 10,
  progress,
  phaseProgress = 0,
}: ProgressRingProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const { tokens } = useTheme();

  const progressValue = useSharedValue(progress);
  const phaseValue = useSharedValue(phaseProgress);

  useEffect(() => {
    progressValue.value = withTiming(progress, {
      duration: 750,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress, progressValue]);

  useEffect(() => {
    phaseValue.value = withTiming(phaseProgress, {
      duration: 500,
      easing: Easing.out(Easing.cubic),
    });
  }, [phaseProgress, phaseValue]);

  const animatedProgressProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - Math.min(1, Math.max(0, progressValue.value))),
  }));

  const animatedPhaseProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - Math.min(1, Math.max(0, phaseValue.value))),
  }));

  return (
    <View>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
          <Circle
            stroke={tokens.translucentSurface}
            opacity={0.6}
            fill="transparent"
            strokeWidth={strokeWidth}
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          <AnimatedCircle
            stroke={tokens.accentSoft}
            fill="transparent"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            animatedProps={animatedProgressProps}
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          <AnimatedCircle
            stroke={tokens.accent}
            fill="transparent"
            strokeLinecap="round"
            strokeWidth={strokeWidth * 0.6}
            strokeDasharray={`${circumference} ${circumference}`}
            animatedProps={animatedPhaseProps}
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
        </G>
      </Svg>
    </View>
  );
};
