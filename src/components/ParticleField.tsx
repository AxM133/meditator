import { memo, useEffect, useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useTheme } from "@/theme/useTheme";

interface ParticleFieldProps {
  count?: number;
  paused?: boolean;
  size?: number;
}

interface ParticleConfig {
  id: string;
  size: number;
  offsetX: number;
  offsetY: number;
  amplitude: number;
  duration: number;
  delay: number;
}

const FloatingParticle = memo(
  ({
    config,
    paused,
    reduceMotion,
    color,
  }: {
    config: ParticleConfig;
    paused: boolean;
    reduceMotion: boolean;
    color: string;
  }) => {
    const progress = useSharedValue(0);

    useEffect(() => {
      if (reduceMotion || paused) {
        cancelAnimation(progress);
        progress.value = 0;
        return;
      }
      progress.value = 0;
      progress.value = withDelay(
        config.delay,
        withRepeat(
          withTiming(1, {
            duration: config.duration,
            easing: Easing.inOut(Easing.quad),
          }),
          -1,
          true,
        ),
      );

      return () => {
        cancelAnimation(progress);
      };
    }, [paused, reduceMotion, config.delay, config.duration, progress]);

    const animatedStyle = useAnimatedStyle(() => {
      const y =
        config.offsetY + interpolate(progress.value, [0, 1], [0, -config.amplitude]);
      const x =
        config.offsetX + interpolate(progress.value, [0, 1], [0, config.amplitude * 0.4]);
      const opacity = interpolate(progress.value, [0, 0.5, 1], [0.1, 0.35, 0.1]);
      return {
        transform: [{ translateY: y }, { translateX: x }],
        opacity,
      };
    });

    return (
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            width: config.size,
            height: config.size,
            borderRadius: config.size / 2,
            backgroundColor: color,
            opacity: 0.18,
          },
          animatedStyle,
        ]}
      />
    );
  },
);

export const ParticleField = ({ count = 12, paused = false }: ParticleFieldProps) => {
  const { tokens } = useTheme();
  const reduceMotion = useReducedMotion();

  const particles = useMemo<ParticleConfig[]>(() => {
    return new Array(count).fill(null).map((_, index) => {
      const size = Math.random() * 34 + 24;
      return {
        id: `particle-${index}`,
        size,
        offsetX: (Math.random() - 0.5) * 160,
        offsetY: (Math.random() - 0.5) * 160,
        amplitude: Math.random() * 20 + 16,
        duration: Math.random() * 6000 + 7000,
        delay: Math.random() * 3000,
      };
    });
  }, [count]);

  if (reduceMotion) {
    return null;
  }

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.container]}>
      {particles.map((particle) => (
        <FloatingParticle
          key={particle.id}
          config={particle}
          paused={paused}
          reduceMotion={reduceMotion}
          color={tokens.accentSoft}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
});
