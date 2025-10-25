import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Pressable, StyleSheet, Text, ViewStyle, StyleProp } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { useTheme } from "@/theme/useTheme";

interface GlassButtonProps {
  title: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  variant?: "primary" | "secondary" | "accent";
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  icon?: string;
  fullWidth?: boolean;
}

export const GlassButton = React.forwardRef<any, GlassButtonProps>(
  (
    {
      title,
      onPress,
      style,
      variant = "primary",
      size = "medium",
      disabled = false,
      icon,
      fullWidth = false,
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
      if (!disabled) {
        scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
        opacity.value = withTiming(0.8, { duration: 100 });
      }
    };

    const handlePressOut = () => {
      if (!disabled) {
        scale.value = withSpring(1, { damping: 15, stiffness: 300 });
        opacity.value = withTiming(1, { duration: 100 });
      }
    };

    const getButtonColors = () => {
      switch (variant) {
        case "accent":
          return {
            background: tokens.accent,
            text: "#fff",
            border: tokens.accent,
            gradient: [tokens.accent, tokens.accentSoft],
          };
        case "secondary":
          return {
            background: tokens.translucentSurface,
            text: tokens.primaryText,
            border: tokens.outline,
            gradient: [tokens.translucentSurface, tokens.surface],
          };
        default:
          return {
            background: tokens.surface,
            text: tokens.primaryText,
            border: tokens.outline,
            gradient: [tokens.surface, tokens.surfaceElevated],
          };
      }
    };

    const getButtonSize = () => {
      switch (size) {
        case "small":
          return { paddingVertical: 8, paddingHorizontal: 16, fontSize: 14 };
        case "large":
          return { paddingVertical: 18, paddingHorizontal: 32, fontSize: 18 };
        default:
          return { paddingVertical: 14, paddingHorizontal: 24, fontSize: 16 };
      }
    };

    const colors = getButtonColors();
    const sizeProps = getButtonSize();

    return (
      <Pressable
        ref={ref}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={[
          {
            width: fullWidth ? "100%" : "auto",
            opacity: disabled ? 0.5 : 1,
          },
          style,
        ]}
      >
        <Animated.View
          style={[
            styles.button,
            {
              borderRadius: sizeProps.paddingVertical + 8,
              borderColor: colors.border,
              ...sizeProps,
            },
            animatedStyle,
          ]}
        >
          {/* Blur background */}
          <BlurView
            tint={tokens.blurTint}
            intensity={variant === "accent" ? 60 : 40}
            style={[
              StyleSheet.absoluteFill,
              { borderRadius: sizeProps.paddingVertical + 8 },
            ]}
          />

          {/* Gradient overlay */}
          <LinearGradient
            colors={colors.gradient as [string, string, ...string[]]}
            style={[
              StyleSheet.absoluteFill,
              { borderRadius: sizeProps.paddingVertical + 8 },
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />

          {/* Content */}
          <Text
            style={[
              styles.buttonText,
              {
                color: colors.text,
                fontSize: sizeProps.fontSize,
                fontFamily: variant === "accent" ? "Atkinson-Bold" : "Atkinson-SemiBold",
              },
            ]}
          >
            {title}
          </Text>

          {/* Subtle highlight */}
          <LinearGradient
            colors={[
              "rgba(255, 255, 255, 0.2)",
              "rgba(255, 255, 255, 0.05)",
              "transparent",
            ]}
            style={[
              StyleSheet.absoluteFill,
              {
                borderRadius: sizeProps.paddingVertical + 8,
                top: 0,
                height: "50%",
              },
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        </Animated.View>
      </Pressable>
    );
  },
);

GlassButton.displayName = "GlassButton";

const styles = StyleSheet.create({
  button: {
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    shadowOpacity: 0.1,
    elevation: 4,
  },
  buttonText: {
    textAlign: "center",
    letterSpacing: 0.2,
  },
});
