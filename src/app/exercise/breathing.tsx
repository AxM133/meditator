import { Ionicons } from "@expo/vector-icons";
import { Audio, InterruptionModeIOS } from "expo-av";
import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { GlassCard } from "@/components/GlassCard";
import { ParticleField } from "@/components/ParticleField";
import { ProgressRing } from "@/components/ProgressRing";
import { Sheet } from "@/components/Sheet";
import { TimerControls } from "@/components/TimerControls";
import { createBreathingPlan } from "@/logic/presets";
import type { BreathingPreset } from "@/logic/presets";
import {
  createTimerEngine,
  TimerEngine,
  TimerEvent,
  TimerSnapshot,
} from "@/logic/timerEngine";
import { useAppStore } from "@/state/store";
import { useTheme } from "@/theme/useTheme";

const AnimatedBubble = Animated.createAnimatedComponent(View);

interface EditorState {
  label: string;
  minutes: number;
  inhale: number;
  hold: number;
  exhale: number;
  rest: number;
}

const mapPresetToEditor = (preset: BreathingPreset): EditorState => ({
  label: preset.label,
  minutes: preset.minutes,
  inhale: preset.inhale,
  hold: preset.hold,
  exhale: preset.exhale,
  rest: preset.rest,
});

const clampSeconds = (value: number, min = 0, max = 30) =>
  Math.min(max, Math.max(min, Math.round(value)));

export default function BreathingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ preset?: string }>();
  const { tokens } = useTheme();
  const settings = useAppStore((state) => state.settings);
  useKeepAwake("breathing");

  const breathingPresets = useAppStore((state) => state.presets.breathingPresets);
  const customPresets = useAppStore((state) => state.presets.customBreathingPresets);
  const savePreset = useAppStore((state) => state.actions.saveBreathingPreset);
  const logSession = useAppStore((state) => state.actions.logSession);

  const presetFromParams = useMemo(() => {
    if (!params.preset) {
      return breathingPresets[0];
    }
    return (
      breathingPresets.find((item) => item.id === params.preset) ||
      customPresets.find((item) => item.id === params.preset) ||
      breathingPresets[0]
    );
  }, [params.preset, breathingPresets, customPresets]);

  const [editor, setEditor] = useState<EditorState>(mapPresetToEditor(presetFromParams));
  const [sheetOpen, setSheetOpen] = useState(false);
  const [snapshot, setSnapshot] = useState<TimerSnapshot>(() =>
    createTimerEngine(createBreathingPlan(presetFromParams)).getSnapshot(),
  );
  const [currentPlanId, setCurrentPlanId] = useState<string>(presetFromParams.id);
  const engineRef = useRef<TimerEngine | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const completionLoggedRef = useRef(false);

  const plan = useMemo(() => {
    const basePreset: BreathingPreset = {
      id: currentPlanId,
      label: editor.label,
      inhale: editor.inhale,
      hold: editor.hold,
      exhale: editor.exhale,
      rest: editor.rest,
      minutes: editor.minutes,
    };
    return createBreathingPlan(basePreset);
  }, [editor, currentPlanId]);

  const bubbleScale = useSharedValue(1);
  const bubbleOpacity = useSharedValue(0.9);

  useEffect(() => {
    setEditor(mapPresetToEditor(presetFromParams));
    setCurrentPlanId(presetFromParams.id);
  }, [presetFromParams]);

  const ensureSound = async () => {
    if (!settings.sound) {
      return null;
    }
    if (soundRef.current) {
      return soundRef.current;
    }
    const { sound } = await Audio.Sound.createAsync(
      require("../../../assets/sounds/ambient.mp3"),
      {
        isLooping: true,
        volume: 0.35,
      },
    );
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      interruptionModeIOS: InterruptionModeIOS.DoNotMix,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });
    soundRef.current = sound;
    return sound;
  };

  const handleEvent = (event: TimerEvent) => {
    setSnapshot(event.snapshot);

    if (event.type === "phase") {
      completionLoggedRef.current = false;
      if (!settings.haptics || !event.snapshot.currentPhase) {
        return;
      }
      const phaseType = event.snapshot.currentPhase.type;
      if (phaseType === "inhale") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else if (phaseType === "hold") {
        Haptics.selectionAsync();
      } else if (phaseType === "exhale") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    }

    if (event.type === "complete" && !completionLoggedRef.current) {
      completionLoggedRef.current = true;
      const totalMinutes =
        plan.meta?.minutes ??
        plan.phases.reduce((sum, phase) => sum + phase.seconds, 0) / 60;
      logSession({
        exercise: "breathing",
        minutes: totalMinutes,
        plan,
      });
      if (settings.haptics) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      stopAmbient();
    }
  };

  const stopAmbient = async () => {
    if (soundRef.current) {
      try {
        await soundRef.current.stopAsync();
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    const engine = createTimerEngine(plan);
    engineRef.current = engine;
    setSnapshot(engine.getSnapshot());
    completionLoggedRef.current = false;
    const unsubscribe = engine.subscribe(handleEvent);
    return () => {
      unsubscribe();
      engine.stop();
    };
  }, [plan]);

  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(() => undefined);
      }
    };
  }, []);

  useEffect(() => {
    const phase = snapshot.currentPhase;
    if (!phase) {
      return;
    }
    let targetScale = 1;
    if (phase.type === "inhale") {
      targetScale = 1.12;
    } else if (phase.type === "hold") {
      targetScale = 1.08;
    } else if (phase.type === "exhale") {
      targetScale = 0.96;
    } else if (phase.type === "rest") {
      targetScale = 1.0;
    }
    bubbleScale.value = withTiming(targetScale, {
      duration: Math.min(phase.seconds * 900, 2600),
      easing: Easing.inOut(Easing.quad),
    });
    bubbleOpacity.value = withTiming(phase.type === "rest" ? 0.6 : 0.85, {
      duration: 1200,
    });
  }, [snapshot.currentPhase, bubbleScale, bubbleOpacity]);

  const bubbleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bubbleScale.value }],
    opacity: bubbleOpacity.value,
  }));

  const start = async () => {
    if (!engineRef.current) {
      return;
    }
    completionLoggedRef.current = false;
    engineRef.current.start();
    if (settings.sound) {
      const sound = await ensureSound();
      await sound?.playAsync();
    }
  };

  const pause = async () => {
    if (!engineRef.current) {
      return;
    }
    engineRef.current.pause();
    try {
      await soundRef.current?.pauseAsync();
    } catch {
      // ignore sound errors
    }
  };

  const resume = async () => {
    if (!engineRef.current) {
      return;
    }
    engineRef.current.resume();
    if (settings.sound) {
      await ensureSound().then((sound) => sound?.playAsync());
    }
  };

  const stop = async () => {
    if (!engineRef.current) {
      return;
    }
    engineRef.current.stop();
    await stopAmbient();
  };

  const skip = () => {
    engineRef.current?.skipPhase();
  };

  const onApplyPreset = (preset: BreathingPreset) => {
    setEditor(mapPresetToEditor(preset));
    setCurrentPlanId(preset.id);
    setSheetOpen(false);
  };

  const onSavePreset = () => {
    const id = editor.label.trim().toLowerCase().replace(/\s+/g, "-");
    const preset: BreathingPreset = {
      id: id.length > 0 ? id : `custom-${Date.now()}`,
      label: editor.label.length > 0 ? editor.label : "Custom",
      inhale: editor.inhale,
      hold: editor.hold,
      exhale: editor.exhale,
      rest: editor.rest,
      minutes: editor.minutes,
    };
    savePreset(preset);
    setCurrentPlanId(preset.id);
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
          <Text style={[styles.title, { color: tokens.primaryText }]}>Breathing</Text>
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
          <AnimatedBubble
            style={[
              StyleSheet.absoluteFill,
              styles.bubble,
              { backgroundColor: tokens.accentSoft },
              bubbleStyle,
            ]}
          />
          <View style={styles.timerContent}>
            <Text style={[styles.phaseLabel, { color: tokens.secondaryText }]}>
              {snapshot.currentPhase?.label ?? "Completed"}
            </Text>
            <Text style={[styles.timer, { color: tokens.primaryText }]}>
              {formatTime(snapshot.remainingSeconds)}
            </Text>
          </View>
        </View>

        <GlassCard style={{ gap: 12 }}>
          <Text style={[styles.sectionTitle, { color: tokens.secondaryText }]}>
            Pattern
          </Text>
          <View style={styles.patternRow}>
            <PatternValue label="Inhale" value={editor.inhale} />
            <PatternValue label="Hold" value={editor.hold} />
            <PatternValue label="Exhale" value={editor.exhale} />
            <PatternValue label="Rest" value={editor.rest} />
          </View>
          <TimerControls
            status={snapshot.status}
            onStart={start}
            onPause={pause}
            onResume={resume}
            onStop={stop}
            onSkip={skip}
          />
        </GlassCard>
      </ScrollView>

      <Sheet
        open={sheetOpen}
        title="Breathing Settings"
        onClose={() => setSheetOpen(false)}
      >
        <View style={styles.sheetContent}>
          <Text style={[styles.sheetLabel, { color: tokens.secondaryText }]}>
            Duration (minutes)
          </Text>
          <NumberField
            value={editor.minutes}
            onChange={(value) =>
              setEditor((prev) => ({ ...prev, minutes: Math.max(1, value) }))
            }
            min={1}
            max={60}
          />
          <Text style={[styles.sheetLabel, { color: tokens.secondaryText }]}>
            Pattern seconds
          </Text>
          <View style={styles.sheetRow}>
            <NumberField
              label="Inhale"
              value={editor.inhale}
              onChange={(value) =>
                setEditor((prev) => ({ ...prev, inhale: clampSeconds(value, 1, 20) }))
              }
              min={1}
              max={30}
            />
            <NumberField
              label="Hold"
              value={editor.hold}
              onChange={(value) =>
                setEditor((prev) => ({ ...prev, hold: clampSeconds(value, 0, 30) }))
              }
              min={0}
              max={30}
            />
          </View>
          <View style={styles.sheetRow}>
            <NumberField
              label="Exhale"
              value={editor.exhale}
              onChange={(value) =>
                setEditor((prev) => ({ ...prev, exhale: clampSeconds(value, 1, 30) }))
              }
              min={1}
              max={30}
            />
            <NumberField
              label="Rest"
              value={editor.rest}
              onChange={(value) =>
                setEditor((prev) => ({ ...prev, rest: clampSeconds(value, 0, 30) }))
              }
              min={0}
              max={30}
            />
          </View>
          <Text style={[styles.sheetLabel, { color: tokens.secondaryText }]}>
            Presets
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12 }}
          >
            {[...breathingPresets, ...customPresets].map((preset) => (
              <Pressable
                key={preset.id}
                onPress={() => onApplyPreset(preset)}
                style={[
                  styles.presetChip,
                  {
                    borderColor:
                      currentPlanId === preset.id ? tokens.accent : tokens.outline,
                    backgroundColor:
                      currentPlanId === preset.id ? tokens.accentSoft : tokens.surface,
                  },
                ]}
              >
                <Text style={{ color: tokens.primaryText, fontFamily: "Atkinson" }}>
                  {preset.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          <Text style={[styles.sheetLabel, { color: tokens.secondaryText }]}>
            Save as preset
          </Text>
          <TextInput
            placeholder="Preset name"
            value={editor.label}
            onChangeText={(text) => setEditor((prev) => ({ ...prev, label: text }))}
            placeholderTextColor={tokens.mutedText}
            style={[
              styles.textInput,
              {
                borderColor: tokens.outline,
                color: tokens.primaryText,
                backgroundColor: tokens.surface,
              },
            ]}
          />
          <Pressable
            onPress={onSavePreset}
            style={[
              styles.saveButton,
              {
                backgroundColor: tokens.accent,
              },
            ]}
          >
            <Text style={styles.saveLabel}>Save preset</Text>
          </Pressable>
        </View>
      </Sheet>
    </View>
  );
}

const PatternValue = ({ label, value }: { label: string; value: number }) => (
  <View style={{ alignItems: "center", flex: 1 }}>
    <Text style={{ fontFamily: "Atkinson-Bold", fontSize: 18 }}>{value}s</Text>
    <Text style={{ fontFamily: "Atkinson", fontSize: 12, opacity: 0.7 }}>{label}</Text>
  </View>
);

const NumberField = ({
  label,
  value,
  onChange,
  min,
  max,
}: {
  label?: string;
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
      {label ? <Text style={styles.numberFieldLabel}>{label}</Text> : null}
      <View style={styles.numberFieldControls}>
        <Pressable
          onPress={decrement}
          style={[styles.circleButton, { backgroundColor: tokens.accentSoft }]}
        >
          <Ionicons name="remove" size={18} color={tokens.primaryText} />
        </Pressable>
        <Text style={styles.numberValue}>{value}</Text>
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
    paddingTop: 20,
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
    marginTop: 24,
  },
  iconButton: {
    padding: 8,
    borderRadius: 12,
  },
  title: {
    fontSize: 20,
    fontFamily: "Atkinson-Bold",
  },
  timerContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    marginBottom: 12,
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
    fontSize: 16,
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  bubble: {
    borderRadius: 200,
    margin: 40,
  },
  sectionTitle: {
    fontFamily: "Atkinson-Bold",
    fontSize: 15,
  },
  patternRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  sheetContent: {
    gap: 16,
    paddingBottom: 16,
  },
  sheetLabel: {
    fontFamily: "Atkinson-Bold",
    fontSize: 14,
  },
  sheetRow: {
    flexDirection: "row",
    gap: 16,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  textInput: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: "Atkinson",
  },
  saveButton: {
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
  },
  saveLabel: {
    color: "#fff",
    fontFamily: "Atkinson-Bold",
    fontSize: 15,
  },
  numberField: {
    flex: 1,
    gap: 8,
  },
  numberFieldLabel: {
    fontFamily: "Atkinson",
    fontSize: 13,
    opacity: 0.8,
  },
  numberFieldControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  circleButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  numberValue: {
    fontFamily: "Atkinson-Bold",
    fontSize: 18,
  },
});
