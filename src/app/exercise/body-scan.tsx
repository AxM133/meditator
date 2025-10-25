import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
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
import { createBodyScanPlan, BodyScanPreset, DEFAULT_PRESETS } from "@/logic/presets";
import {
  createTimerEngine,
  TimerEngine,
  TimerEvent,
  TimerSnapshot,
} from "@/logic/timerEngine";
import { useAppStore } from "@/state/store";
import { useTheme } from "@/theme/useTheme";

const AnimatedGlassCard = Animated.createAnimatedComponent(GlassCard);

export default function BodyScanScreen() {
  const router = useRouter();
  const { tokens } = useTheme();
  const settings = useAppStore((state) => state.settings);
  useKeepAwake("body-scan");

  const presetFromStore = useAppStore((state) => state.presets.bodyScanPreset);
  const updatePreset = useAppStore((state) => state.actions.updateBodyScanPreset);
  const logSession = useAppStore((state) => state.actions.logSession);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [preset, setPreset] = useState<BodyScanPreset>({ ...presetFromStore });

  useEffect(() => {
    setPreset({ ...presetFromStore });
  }, [presetFromStore]);

  const plan = useMemo(
    () =>
      createBodyScanPlan(
        {
          regions: preset.regions,
          secondsPerRegion: preset.secondsPerRegion,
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

  const glow = useSharedValue(0.6);

  const handleEvent = (event: TimerEvent) => {
    setSnapshot(event.snapshot);

    if (event.type === "phase") {
      completionLogged.current = false;
      if (settings.haptics) {
        Haptics.selectionAsync();
      }
    }

    if (event.type === "complete" && !completionLogged.current) {
      completionLogged.current = true;
      const minutes =
        plan.meta?.minutes ??
        plan.phases.reduce((sum, phase) => sum + phase.seconds, 0) / 60;
      logSession({
        exercise: "body-scan",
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
    glow.value = withTiming(phaseProgressIntensity(phase.seconds), {
      duration: 600,
    });
  }, [snapshot.currentPhase, glow]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
  }));

  const start = () => engineRef.current?.start();
  const pause = () => engineRef.current?.pause();
  const resume = () => engineRef.current?.resume();
  const stop = () => engineRef.current?.stop();
  const skip = () => engineRef.current?.skipPhase();

  const onSavePreset = () => {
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
            accessibilityRole="button"
            onPress={() => router.back()}
            style={styles.iconButton}
          >
            <Ionicons name="chevron-back" size={24} color={tokens.primaryText} />
          </Pressable>
          <Text style={[styles.title, { color: tokens.primaryText }]}>Body Scan</Text>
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
              {snapshot.currentPhase?.label ?? "Relax"}
            </Text>
            <Text style={[styles.timer, { color: tokens.primaryText }]}>
              {formatTime(snapshot.remainingSeconds)}
            </Text>
          </View>
        </View>

        <AnimatedGlassCard entering={FadeInUp.delay(120)}>
          <Text style={[styles.sectionTitle, { color: tokens.secondaryText }]}>
            Regions
          </Text>
          <View style={styles.regionList}>
            {plan.phases.map((phase, index) => {
              const isCurrent = index === snapshot.phaseIndex;
              return (
                <View
                  key={`${phase.label}-${index}`}
                  style={[
                    styles.regionItem,
                    {
                      backgroundColor: isCurrent
                        ? tokens.accentSoft
                        : tokens.translucentSurface,
                      borderColor: tokens.outline,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.regionLabel,
                      {
                        color: tokens.primaryText,
                        opacity: isCurrent ? 1 : 0.7,
                      },
                    ]}
                  >
                    {phase.label}
                  </Text>
                  <Text style={[styles.regionDuration, { color: tokens.secondaryText }]}>
                    {phase.seconds}s
                  </Text>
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
        </AnimatedGlassCard>
      </ScrollView>

      <Sheet
        open={sheetOpen}
        title="Body Scan Settings"
        onClose={() => setSheetOpen(false)}
      >
        <View style={styles.sheetContent}>
          <Text style={[styles.sheetLabel, { color: tokens.secondaryText }]}>
            Seconds per region
          </Text>
          <NumberField
            value={preset.secondsPerRegion}
            min={10}
            max={120}
            onChange={(value) =>
              setPreset((prev) => ({ ...prev, secondsPerRegion: value }))
            }
          />
          <Text style={[styles.sheetLabel, { color: tokens.secondaryText }]}>
            Regions (one per line)
          </Text>
          <TextInput
            multiline
            value={preset.regions.join("\n")}
            style={[
              styles.textInput,
              styles.textArea,
              {
                borderColor: tokens.outline,
                color: tokens.primaryText,
                backgroundColor: tokens.surface,
              },
            ]}
            onChangeText={(text) =>
              setPreset((prev) => ({
                ...prev,
                regions: text
                  .split(/\n+/)
                  .map((item) => item.trim())
                  .filter(Boolean),
              }))
            }
            placeholder={"Head\nNeck\nShoulders..."}
            placeholderTextColor={tokens.mutedText}
          />
          <View style={styles.sheetButtons}>
            <Pressable
              style={[styles.secondaryButton, { borderColor: tokens.outline }]}
              onPress={() => setPreset({ ...DEFAULT_PRESETS.bodyScan })}
            >
              <Text style={[styles.secondaryButtonLabel, { color: tokens.primaryText }]}>
                Reset default
              </Text>
            </Pressable>
            <Pressable
              style={[styles.primaryButton, { backgroundColor: tokens.accent }]}
              onPress={onSavePreset}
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
  value,
  onChange,
  min,
  max,
}: {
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
      <Pressable
        onPress={decrement}
        style={[styles.circleButton, { backgroundColor: tokens.accentSoft }]}
      >
        <Ionicons name="remove" size={18} color={tokens.primaryText} />
      </Pressable>
      <Text style={[styles.numberValue, { color: tokens.primaryText }]}>{value}s</Text>
      <Pressable
        onPress={increment}
        style={[styles.circleButton, { backgroundColor: tokens.accentSoft }]}
      >
        <Ionicons name="add" size={18} color={tokens.primaryText} />
      </Pressable>
    </View>
  );
};

const phaseProgressIntensity = (seconds: number) =>
  Math.min(0.9, Math.max(0.4, seconds / 40));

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
  timer: {
    fontSize: 44,
    fontFamily: "Atkinson-Bold",
    letterSpacing: -0.4,
  },
  phaseLabel: {
    fontFamily: "Atkinson",
    fontSize: 15,
    marginBottom: 12,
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
  regionList: {
    gap: 10,
  },
  regionItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  regionLabel: {
    fontFamily: "Atkinson-Bold",
    fontSize: 15,
  },
  regionDuration: {
    fontFamily: "Atkinson",
    fontSize: 13,
  },
  sheetContent: {
    gap: 16,
    paddingBottom: 16,
  },
  sheetLabel: {
    fontFamily: "Atkinson-Bold",
    fontSize: 14,
  },
  textInput: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Atkinson",
  },
  textArea: {
    minHeight: 120,
  },
  sheetButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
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
    fontSize: 16,
  },
});
