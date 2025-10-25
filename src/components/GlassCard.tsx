import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import type { PropsWithChildren, ReactNode } from "react";
import React from "react";
import { StyleSheet, View, ViewStyle, StyleProp, Pressable } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

import { useTheme } from "@/theme/useTheme";

interface GlassCardProps extends PropsWithChildren {
  style?: StyleProp<ViewStyle>;
  overlay?: ReactNode;
  padding?: number;
  highlight?: boolean;
  interactive?: boolean;
  onPress?: () => void;
  intensity?: number;
  borderRadius?: number;
}

export const GlassCard = React.forwardRef<View, GlassCardProps>(
  (
    {
      children,
      style,
      overlay,
      padding = 18,
      highlight = true,
      interactive = false,
      onPress,
      intensity,
      borderRadius = 22,
    },
    ref,
  ) => {
    const { tokens } = useTheme();
    const scale = useSharedValue(1);
    const opacity = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => {
      return {
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
      };
    });

    const handlePressIn = () => {
      if (interactive) {
        scale.value = withSpring(0.98, { damping: 15, stiffness: 300 });
        opacity.value = withSpring(0.9, { damping: 15, stiffness: 300 });
      }
    };

    const handlePressOut = () => {
      if (interactive) {
        scale.value = withSpring(1, { damping: 15, stiffness: 300 });
        opacity.value = withSpring(1, { damping: 15, stiffness: 300 });
      }
    };

    const blurIntensity = intensity ?? (highlight ? 80 : 60);
    const cardRadius = borderRadius;

    const CardContent = (
      <Animated.View
        ref={ref}
        style={[
          styles.wrapper,
          {
            shadowColor: tokens.shadow,
            borderRadius: cardRadius,
          },
          animatedStyle,
          style,
        ]}
      >
        {/* Enhanced blur layers */}
        <BlurView
          tint={tokens.blurTint}
          intensity={blurIntensity}
          style={[StyleSheet.absoluteFill, { borderRadius: cardRadius }]}
        />

        {/* Additional blur layer for depth */}
        <BlurView
          tint={tokens.blurTint}
          intensity={blurIntensity * 0.3}
          style={[StyleSheet.absoluteFill, { borderRadius: cardRadius }]}
        />

        {/* Enhanced gradient overlay */}
        {highlight ? (
          <LinearGradient
            colors={tokens.gradient.accent as [string, string, ...string[]]}
            style={[StyleSheet.absoluteFill, { borderRadius: cardRadius }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        ) : null}

        {/* Subtle inner glow */}
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: cardRadius,
              backgroundColor: tokens.accentSoft,
              opacity: 0.1,
            },
          ]}
        />

        {/* Main content */}
        <View
          style={[
            styles.inner,
            {
              padding,
              borderColor: tokens.outline,
              backgroundColor: tokens.surface,
              borderRadius: cardRadius,
            },
          ]}
        >
          {children}
        </View>

        {/* Glass reflection effect */}
        <LinearGradient
          colors={[
            "rgba(255, 255, 255, 0.1)",
            "rgba(255, 255, 255, 0.05)",
            "transparent",
          ]}
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: cardRadius,
              top: 0,
              height: "50%",
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />

        {overlay}
      </Animated.View>
    );

    if (interactive && onPress) {
      return (
        <Pressable
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={{ borderRadius: cardRadius }}
        >
          {CardContent}
        </Pressable>
      );
    }

    return CardContent;
  },
);

GlassCard.displayName = "GlassCard";

const styles = StyleSheet.create({
  wrapper: {
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    position: "relative",
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 24,
    shadowOpacity: 0.15,
    elevation: 8,
  },
  inner: {
    position: "relative",
    zIndex: 1,
  },
});
