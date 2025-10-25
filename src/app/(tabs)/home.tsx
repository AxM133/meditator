import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";

import { GlassCard } from "@/components/GlassCard";
import { ParticleField } from "@/components/ParticleField";
import { useTranslation } from "@/locales";
import { useAppStore } from "@/state/store";
import type { ThemeTokens } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";

const AnimatedCard = Animated.createAnimatedComponent(GlassCard);

export default function HomeScreen() {
  const router = useRouter();
  const { tokens } = useTheme();
  const t = useTranslation();
  const stats = useAppStore((state) => state.stats);
  const lastUsed = useAppStore((state) => state.lastUsed);
  const breathingPresets = useAppStore((state) => state.presets.breathingPresets);

  const quickStartItems = useMemo(() => {
    const defaults = [
      {
        id: "box",
        label: "Box Breathing",
        exercise: "breathing" as const,
        target: "/exercise/breathing?preset=box",
      },
      {
        id: "body-scan",
        label: "Full Body Scan",
        exercise: "body-scan" as const,
        target: "/exercise/body-scan",
      },
      {
        id: "focus",
        label: "Focus 25",
        exercise: "focus" as const,
        target: "/exercise/focus",
      },
    ];

    if (lastUsed.exercise) {
      const label =
        breathingPresets.find((preset) => preset.id === lastUsed.presetId)?.label ??
        "Resume";
      return [
        {
          id: "recent",
          label: `Continue ${label}`,
          exercise: lastUsed.exercise,
          target: `/exercise/${lastUsed.exercise}${
            lastUsed.presetId ? `?preset=${lastUsed.presetId}` : ""
          }`,
        },
        ...defaults,
      ];
    }
    return defaults;
  }, [lastUsed, breathingPresets]);

  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      <ParticleField />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: tokens.primaryText }]}>
              {t.home.title}
            </Text>
            <Text style={[styles.subtitle, { color: tokens.secondaryText }]}>
              {t.home.subtitle}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => router.push("/stats" as const)}
              style={[
                styles.headerButton,
                { backgroundColor: tokens.translucentSurface },
              ]}
              accessibilityLabel="View stats"
            >
              <Ionicons name="stats-chart" size={22} color={tokens.primaryText} />
            </Pressable>
            <Pressable
              onPress={() => router.push("/settings" as const)}
              style={[
                styles.headerButton,
                { backgroundColor: tokens.translucentSurface },
              ]}
              accessibilityLabel="Open settings"
            >
              <Ionicons name="settings-outline" size={22} color={tokens.primaryText} />
            </Pressable>
          </View>
        </View>

        <AnimatedCard
          entering={FadeInUp.delay(90).springify()}
          style={styles.card}
          intensity={95}
          borderRadius={28}
        >
          <Text style={[styles.cardTitle, { color: tokens.secondaryText }]}>
            {t.home.today}
          </Text>
          <View style={styles.statsRow}>
            <StatBlock
              label={t.home.minutes}
              value={`${stats.todayMinutes.toFixed(0)}`}
              tokens={tokens}
            />
            <StatBlock label={t.home.streak} value={`${stats.streak}`} tokens={tokens} />
            <StatBlock
              label={t.home.total}
              value={`${stats.totalMinutes.toFixed(0)}`}
              tokens={tokens}
            />
          </View>
          {stats.lastSession ? (
            <View style={styles.lastSession}>
              <Ionicons name="time-outline" size={18} color={tokens.secondaryText} />
              <Text style={[styles.lastSessionText, { color: tokens.secondaryText }]}>
                {t.home.lastSessionTime} •{" "}
                {new Date(stats.lastSession.completedAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                · {stats.lastSession.minutes} {t.home.lastSessionDuration} ·{" "}
                {stats.lastSession.planName}
              </Text>
            </View>
          ) : null}
        </AnimatedCard>

        <AnimatedCard
          entering={FadeInUp.delay(160).springify()}
          style={styles.card}
          intensity={90}
          borderRadius={28}
        >
          <Text style={[styles.cardTitle, { color: tokens.secondaryText }]}>
            {t.home.quickStart}
          </Text>
          <View style={styles.quickRow}>
            {quickStartItems.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => router.push(item.target as any)}
                style={[
                  styles.quickButton,
                  { backgroundColor: tokens.translucentSurface },
                ]}
              >
                <Text style={[styles.quickLabel, { color: tokens.primaryText }]}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </AnimatedCard>

        <AnimatedCard
          entering={FadeInUp.delay(220).springify()}
          style={styles.card}
          intensity={85}
          borderRadius={28}
        >
          <Text style={[styles.cardTitle, { color: tokens.secondaryText }]}>
            {t.home.exercises}
          </Text>
          <View style={styles.exerciseList}>
            <ExerciseCard
              title={t.exercises.breathing}
              description={t.exercises.breathingDescription}
              onPress={() => router.push("/exercise/breathing" as const)}
              tokens={tokens}
              icon="aperture"
            />
            <ExerciseCard
              title={t.exercises.bodyScan}
              description={t.exercises.bodyScanDescription}
              onPress={() => router.push("/exercise/body-scan" as const)}
              tokens={tokens}
              icon="body-outline"
            />
            <ExerciseCard
              title={t.exercises.focus}
              description={t.exercises.focusDescription}
              onPress={() => router.push("/exercise/focus" as const)}
              tokens={tokens}
              icon="timer-outline"
            />
          </View>
        </AnimatedCard>
      </ScrollView>
    </View>
  );
}

const StatBlock = ({
  label,
  value,
  tokens,
}: {
  label: string;
  value: string;
  tokens: ThemeTokens;
}) => (
  <View style={styles.statBlock}>
    <Text style={[styles.statValue, { color: tokens.primaryText }]}>{value}</Text>
    <Text style={[styles.statLabel, { color: tokens.secondaryText }]}>{label}</Text>
  </View>
);

const ExerciseCard = ({
  title,
  description,
  onPress,
  tokens,
  icon,
}: {
  title: string;
  description: string;
  onPress: () => void;
  tokens: ThemeTokens;
  icon: keyof typeof Ionicons.glyphMap;
}) => (
  <Pressable
    onPress={onPress}
    style={[
      styles.exerciseCard,
      {
        borderColor: tokens.outline,
        backgroundColor: tokens.surface,
      },
    ]}
  >
    <Ionicons name={icon} size={22} color={tokens.accent} />
    <View style={{ flex: 1 }}>
      <Text style={[styles.exerciseTitle, { color: tokens.primaryText }]}>{title}</Text>
      <Text style={[styles.exerciseDescription, { color: tokens.mutedText }]}>
        {description}
      </Text>
    </View>
    <Ionicons name="chevron-forward" size={20} color={tokens.mutedText} />
  </Pressable>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
  },
  content: {
    paddingBottom: 120,
    paddingHorizontal: 24,
    gap: 18,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerButton: {
    padding: 10,
    borderRadius: 16,
  },
  title: {
    fontFamily: "Atkinson-Bold",
    fontSize: 32,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: "Atkinson",
    fontSize: 15,
    marginBottom: 8,
  },
  card: {
    gap: 16,
  },
  cardTitle: {
    fontFamily: "Atkinson-Bold",
    fontSize: 16,
    letterSpacing: 0.2,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statBlock: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontFamily: "Atkinson-Bold",
    fontSize: 28,
    letterSpacing: -0.3,
  },
  statLabel: {
    fontFamily: "Atkinson",
    fontSize: 13,
    marginTop: 4,
  },
  lastSession: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  lastSessionText: {
    fontFamily: "Atkinson",
    fontSize: 13,
  },
  quickRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  quickButton: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  quickLabel: {
    fontFamily: "Atkinson-Bold",
    fontSize: 14,
  },
  exerciseList: {
    gap: 12,
  },
  exerciseCard: {
    borderRadius: 18,
    padding: 18,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  exerciseTitle: {
    fontFamily: "Atkinson-Bold",
    fontSize: 16,
    marginBottom: 2,
  },
  exerciseDescription: {
    fontFamily: "Atkinson",
    fontSize: 13,
    lineHeight: 18,
  },
});
