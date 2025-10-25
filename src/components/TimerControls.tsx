import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { TimerStatus } from "@/logic/timerEngine";
import { useTheme } from "@/theme/useTheme";

interface TimerControlsProps {
  status: TimerStatus;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onSkip: () => void;
}

const ActionButton = ({
  icon,
  label,
  onPress,
  muted,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  muted?: boolean;
}) => {
  const { tokens } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor: muted ? tokens.translucentSurface : tokens.surfaceElevated,
          borderColor: tokens.outline,
        },
      ]}
    >
      <Ionicons name={icon} size={22} color={muted ? tokens.mutedText : tokens.accent} />
      <Text
        style={[
          styles.buttonLabel,
          {
            color: muted ? tokens.mutedText : tokens.primaryText,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

export const TimerControls = memo(
  ({ status, onStart, onPause, onResume, onStop, onSkip }: TimerControlsProps) => {
    const isRunning = status === "running";
    const isPaused = status === "paused";

    return (
      <View style={styles.container}>
        <ActionButton icon="play-skip-forward" label="Skip" onPress={onSkip} />
        {isRunning ? (
          <ActionButton icon="pause" label="Pause" onPress={onPause} />
        ) : (
          <ActionButton
            icon={isPaused ? "play" : "play-circle"}
            label={isPaused ? "Resume" : status === "completed" ? "Restart" : "Start"}
            onPress={isPaused ? onResume : onStart}
            muted={false}
          />
        )}
        <ActionButton icon="stop" label="End" onPress={onStop} muted />
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 16,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    gap: 6,
  },
  buttonLabel: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
});
