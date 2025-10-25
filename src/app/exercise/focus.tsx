import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { GlassCard } from "@/components/GlassCard";
import { ParticleField } from "@/components/ParticleField";
import { ProgressRing } from "@/components/ProgressRing";
import { Sheet } from "@/components/Sheet";
import { TimerControls } from "@/components/TimerControls";
import { createFocusPlan, FocusPreset, DEFAULT_PRESETS } from "@/logic/presets";
import {
  createTimerEngine,
  TimerEngine,
  TimerEvent,
  TimerSnapshot,
} from "@/logic/timerEngine";
import { useAppStore } from "@/state/store";
import type { ThemeTokens } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";

const AnimatedCard = Animated.createAnimatedComponent(GlassCard);

export default function FocusScreen() {
  const router = useRouter();
  const { tokens } = useTheme();
  const settings = useAppStore((state) => state.settings);
  useKeepAwake("focus");

  const focusPreset = useAppStore((state) => state.presets.focusPreset);
  const updatePreset = useAppStore((state) => state.actions.updateFocusPreset);
  const logSession = useAppStore((state) => state.actions.logSession);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [preset, setPreset] = useState<FocusPreset>({ ...focusPreset });

  useEffect(() => {
    setPreset({ ...focusPreset });
  }, [focusPreset]);
  const plan = useMemo(
    () =>
      createFocusPlan(
        {
          focusMin: preset.focusMin,
          breakMin: preset.breakMin,
          cycles: preset.cycles,
          transitionBreathSeconds: preset.transitionBreathSeconds,
        },
        undefined,
      ),
    [preset],
  );

  const [snapshot, setSnapshot] = useState<TimerSnapshot>(() =>
    createTimerEngine(plan).getSnapshot(),
  );
  const engineRef = useRef<TimerEngine | null>(null);
  const completionLogged = useRef(false);

  const focusGlow = useSharedValue(0.6);

  const handleEvent = (event: TimerEvent) => {
    setSnapshot(event.snapshot);

    if (event.type === "phase") {
      completionLogged.current = false;
      if (settings.haptics) {
        if (event.snapshot.currentPhase?.type === "focus") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        } else if (event.snapshot.currentPhase?.type === "break") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        } else {
          Haptics.selectionAsync();
        }
      }
    }

    if (event.type === "complete" && !completionLogged.current) {
      completionLogged.current = true;
      const minutes =
        plan.meta?.minutes ??
        plan.phases.reduce((sum, phase) => sum + phase.seconds, 0) / 60;
      logSession({
        exercise: "focus",
        minutes,
        plan,
      });
      if (settings.haptics) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
  };

  useEffect(() => {
    const engine = createTimerEngine(plan);
    engineRef.current = engine;
    setSnapshot(engine.getSnapshot());
    completionLogged.current = false;
    const unsubscribe = engine.subscribe(handleEvent);
    return () => {
      unsubscribe();
      engine.stop();
    };
  }, [plan]);

  useEffect(() => {
    const phase = snapshot.currentPhase;
    if (!phase) {
      return;
    }
    focusGlow.value = withTiming(phase.type === "focus" ? 0.9 : 0.5, {
      duration: 500,
    });
  }, [snapshot.currentPhase, focusGlow]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: focusGlow.value,
  }));

  const start = () => engineRef.current?.start();
  const pause = () => engineRef.current?.pause();
  const resume = () => engineRef.current?.resume();
  const stop = () => engineRef.current?.stop();
  const skip = () => engineRef.current?.skipPhase();

  const onSave = () => {
    updatePreset({ ...preset });
    setSheetOpen(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      <ParticleField paused={snapshot.status !== "running"} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.iconButton}
            accessibilityRole="button"
          >
            <Ionicons name="chevron-back" size={24} color={tokens.primaryText} />
          </Pressable>
          <Text style={[styles.title, { color: tokens.primaryText }]}>Focus Timer</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSheetOpen(true)}
            style={styles.iconButton}
          >
            <Ionicons name="settings-outline" size={22} color={tokens.primaryText} />
          </Pressable>
        </View>

        <View style={styles.timerContainer}>
          <ProgressRing
            progress={snapshot.overallProgress}
            phaseProgress={snapshot.phaseProgress}
            size={260}
          />
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              styles.glowOverlay,
              { backgroundColor: tokens.accentSoft },
              glowStyle,
            ]}
          />
          <View style={styles.timerContent}>
            <Text style={[styles.phaseLabel, { color: tokens.secondaryText }]}>
              {snapshot.currentPhase?.label ?? "Complete"}
            </Text>
            <Text style={[styles.timer, { color: tokens.primaryText }]}>
              {formatTime(snapshot.remainingSeconds)}
            </Text>
          </View>
        </View>

        <AnimatedCard entering={FadeInUp.delay(120)}>
          <Text style={[styles.sectionTitle, { color: tokens.secondaryText }]}>
            Cycles
          </Text>
          <View style={styles.cycleList}>
            {Array.from({ length: preset.cycles }).map((_, index) => {
              const focusLabel = `Focus ${(index + 1).toString()}`;
              const breakLabel = `Break ${(index + 1).toString()}`;
              const currentPhase = snapshot.currentPhase?.label;
              return (
                <View key={`cycle-${index}`} style={styles.cycleRow}>
                  <CycleBadge
                    active={currentPhase === focusLabel}
                    label={`${preset.focusMin}m`}
                    title={focusLabel}
                    tokens={tokens}
                  />
                  {index < preset.cycles - 1 ? (
                    <CycleBadge
                      active={currentPhase === breakLabel}
                      label={`${preset.breakMin}m`}
                      title={breakLabel}
                      tokens={tokens}
                    />
                  ) : null}
                </View>
              );
            })}
          </View>
          <TimerControls
            status={snapshot.status}
            onStart={start}
            onPause={pause}
            onResume={resume}
            onStop={stop}
            onSkip={skip}
          />
        </AnimatedCard>
      </ScrollView>

      <Sheet open={sheetOpen} title="Focus Settings" onClose={() => setSheetOpen(false)}>
        <View style={styles.sheetContent}>
          <NumberField
            label="Focus minutes"
            value={preset.focusMin}
            min={5}
            max={90}
            onChange={(value) => setPreset((prev) => ({ ...prev, focusMin: value }))}
          />
          <NumberField
            label="Break minutes"
            value={preset.breakMin}
            min={1}
            max={30}
            onChange={(value) => setPreset((prev) => ({ ...prev, breakMin: value }))}
          />
          <NumberField
            label="Cycles"
            value={preset.cycles}
            min={1}
            max={8}
            onChange={(value) => setPreset((prev) => ({ ...prev, cycles: value }))}
          />
          <NumberField
            label="Transition breath (s)"
            value={preset.transitionBreathSeconds ?? 6}
            min={0}
            max={30}
            onChange={(value) =>
              setPreset((prev) => ({
                ...prev,
                transitionBreathSeconds: value,
              }))
            }
          />
          <View style={styles.sheetButtons}>
            <Pressable
              style={[styles.secondaryButton, { borderColor: tokens.outline }]}
              onPress={() => setPreset({ ...DEFAULT_PRESETS.focus })}
            >
              <Text style={[styles.secondaryButtonLabel, { color: tokens.primaryText }]}>
                Reset
              </Text>
            </Pressable>
            <Pressable
              style={[styles.primaryButton, { backgroundColor: tokens.accent }]}
              onPress={onSave}
            >
              <Text style={styles.primaryButtonLabel}>Save</Text>
            </Pressable>
          </View>
        </View>
      </Sheet>
    </View>
  );
}

const NumberField = ({
  label,
  value,
  onChange,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
}) => {
  const { tokens } = useTheme();
  const decrement = () => onChange(Math.max(min, value - 1));
  const increment = () => onChange(Math.min(max, value + 1));
  return (
    <View style={styles.numberField}>
      <Text style={[styles.numberLabel, { color: tokens.secondaryText }]}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable
          onPress={decrement}
          style={[styles.circleButton, { backgroundColor: tokens.accentSoft }]}
        >
          <Ionicons name="remove" size={18} color={tokens.primaryText} />
        </Pressable>
        <Text style={[styles.numberValue, { color: tokens.primaryText }]}>{value}</Text>
        <Pressable
          onPress={increment}
          style={[styles.circleButton, { backgroundColor: tokens.accentSoft }]}
        >
          <Ionicons name="add" size={18} color={tokens.primaryText} />
        </Pressable>
      </View>
    </View>
  );
};

const CycleBadge = ({
  active,
  label,
  title,
  tokens,
}: {
  active: boolean;
  label: string;
  title: string;
  tokens: ThemeTokens;
}) => (
  <View
    style={[
      styles.cycleBadge,
      {
        backgroundColor: active ? tokens.accentSoft : tokens.translucentSurface,
        borderColor: tokens.outline,
      },
    ]}
  >
    <Text
      style={[
        styles.cycleTitle,
        { color: tokens.primaryText, opacity: active ? 1 : 0.75 },
      ]}
    >
      {title}
    </Text>
    <Text style={[styles.cycleLabel, { color: tokens.secondaryText }]}>{label}</Text>
  </View>
);

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 24,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 140,
    gap: 24,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconButton: {
    padding: 8,
    borderRadius: 14,
  },
  title: {
    fontSize: 20,
    fontFamily: "Atkinson-Bold",
  },
  timerContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 16,
  },
  timerContent: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  phaseLabel: {
    fontFamily: "Atkinson",
    fontSize: 15,
    marginBottom: 12,
  },
  timer: {
    fontSize: 44,
    fontFamily: "Atkinson-Bold",
  },
  glowOverlay: {
    borderRadius: 200,
    margin: 48,
  },
  sectionTitle: {
    fontFamily: "Atkinson-Bold",
    fontSize: 15,
    marginBottom: 12,
  },
  cycleList: {
    gap: 12,
  },
  cycleRow: {
    flexDirection: "row",
    gap: 12,
  },
  cycleBadge: {
    flex: 1,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  cycleTitle: {
    fontFamily: "Atkinson-Bold",
    fontSize: 14,
  },
  cycleLabel: {
    fontFamily: "Atkinson",
    fontSize: 13,
    marginTop: 2,
  },
  sheetContent: {
    gap: 16,
    paddingBottom: 16,
  },
  sheetButtons: {
    flexDirection: "row",
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    alignItems: "center",
    paddingVertical: 14,
  },
  secondaryButtonLabel: {
    fontFamily: "Atkinson-Bold",
    fontSize: 14,
  },
  primaryButton: {
    flex: 1,
    borderRadius: 16,
    alignItems: "center",
    paddingVertical: 14,
  },
  primaryButtonLabel: {
    fontFamily: "Atkinson-Bold",
    fontSize: 14,
    color: "#fff",
  },
  numberField: {
    gap: 6,
  },
  numberLabel: {
    fontFamily: "Atkinson",
    fontSize: 13,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  circleButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  numberValue: {
    fontFamily: "Atkinson-Bold",
    fontSize: 18,
  },
});
