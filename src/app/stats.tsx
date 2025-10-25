import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { useAppStore } from "@/state/store";
import { useTheme } from "@/theme/useTheme";

export default function StatsScreen() {
  const { tokens } = useTheme();
  const router = useRouter();
  const stats = useAppStore((state) => state.stats);
  const history = useAppStore((state) => state.history);

  const data = useMemo(
    () => history.slice().sort((a, b) => (a.completedAt < b.completedAt ? 1 : -1)),
    [history],
  );

  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      <View style={styles.header}>
        <Ionicons
          name="chevron-back"
          size={24}
          color={tokens.primaryText}
          onPress={() => router.back()}
          accessibilityLabel="Back"
          accessibilityRole="button"
        />
        <Text style={[styles.title, { color: tokens.primaryText }]}>Stats</Text>
        <View style={{ width: 24 }} />
      </View>

      <GlassCard style={styles.summaryCard}>
        <Text style={[styles.summaryLabel, { color: tokens.secondaryText }]}>
          Total meditation
        </Text>
        <Text style={[styles.summaryValue, { color: tokens.primaryText }]}>
          {stats.totalMinutes.toFixed(0)} min
        </Text>
        <View style={styles.summaryRow}>
          <SummaryItem
            label="Today"
            value={`${stats.todayMinutes.toFixed(0)} min`}
            color={tokens.secondaryText}
          />
          <SummaryItem
            label="Streak"
            value={`${stats.streak} day${stats.streak === 1 ? "" : "s"}`}
            color={tokens.secondaryText}
          />
        </View>
      </GlassCard>

      <Text style={[styles.sectionTitle, { color: tokens.secondaryText }]}>History</Text>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 120, gap: 12 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <GlassCard highlight={false} style={styles.historyCard}>
            <View style={styles.historyRow}>
              <View>
                <Text style={[styles.historyTitle, { color: tokens.primaryText }]}>
                  {capitalize(item.exercise)}
                </Text>
                <Text style={[styles.historyMeta, { color: tokens.secondaryText }]}>
                  {new Date(item.completedAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </View>
              <Text style={[styles.historyDuration, { color: tokens.primaryText }]}>
                {item.minutes.toFixed(1)} min
              </Text>
            </View>
          </GlassCard>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={[styles.emptyTitle, { color: tokens.secondaryText }]}>
              No sessions yet
            </Text>
            <Text style={[styles.emptySubtitle, { color: tokens.mutedText }]}>
              Start a breathing, body scan, or focus session to track your progress.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const SummaryItem = ({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) => (
  <View style={styles.summaryItem}>
    <Text style={[styles.summaryMeta, { color }]}>{label}</Text>
    <Text style={[styles.summaryMetaValue, { color }]}>{value}</Text>
  </View>
);

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1).replace("-", " ");

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  title: {
    fontFamily: "Atkinson-Bold",
    fontSize: 22,
    letterSpacing: -0.2,
  },
  summaryCard: {
    gap: 16,
  },
  summaryLabel: {
    fontFamily: "Atkinson",
    fontSize: 14,
  },
  summaryValue: {
    fontFamily: "Atkinson-Bold",
    fontSize: 34,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 24,
  },
  summaryItem: {
    flex: 1,
    gap: 4,
  },
  summaryMeta: {
    fontFamily: "Atkinson",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  summaryMetaValue: {
    fontFamily: "Atkinson-Bold",
    fontSize: 16,
  },
  sectionTitle: {
    fontFamily: "Atkinson-Bold",
    fontSize: 16,
    marginTop: 32,
    marginBottom: 12,
  },
  historyCard: {
    padding: 16,
  },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  historyTitle: {
    fontFamily: "Atkinson-Bold",
    fontSize: 15,
  },
  historyMeta: {
    fontFamily: "Atkinson",
    fontSize: 12,
    marginTop: 3,
  },
  historyDuration: {
    fontFamily: "Atkinson-Bold",
    fontSize: 16,
  },
  emptyState: {
    padding: 32,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontFamily: "Atkinson-Bold",
    fontSize: 16,
  },
  emptySubtitle: {
    fontFamily: "Atkinson",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
});
