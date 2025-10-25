import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { useTranslation } from "@/locales";
import { useAppStore } from "@/state/store";
import { useTheme } from "@/theme/useTheme";

const THEME_OPTIONS = [
  { label: "System", value: "system", icon: "phone-portrait-outline" },
  { label: "Dark", value: "dark", icon: "moon-outline" },
  { label: "Light", value: "light", icon: "sunny-outline" },
] as const;

const LANGUAGE_OPTIONS = [
  { label: "English", value: "en", flag: "🇺🇸" },
  { label: "Русский", value: "ru", flag: "🇷🇺" },
] as const;

export default function SettingsScreen() {
  const router = useRouter();
  const { tokens } = useTheme();
  const t = useTranslation();
  const settings = useAppStore((state) => state.settings);
  const setTheme = useAppStore((state) => state.actions.setTheme);
  const setLanguage = useAppStore((state) => state.actions.setLanguage);
  const toggleSetting = useAppStore((state) => state.actions.toggleSetting);
  const resetHistory = useAppStore((state) => state.actions.resetHistory);

  const onReset = () => {
    Alert.alert(t.settings.resetConfirmTitle, t.settings.resetConfirmMessage, [
      { text: t.common.cancel, style: "cancel" },
      {
        text: t.common.reset,
        style: "destructive",
        onPress: resetHistory,
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.backButton, { backgroundColor: tokens.translucentSurface }]}
        >
          <Ionicons name="chevron-back" size={24} color={tokens.primaryText} />
        </Pressable>
        <Text style={[styles.title, { color: tokens.primaryText }]}>
          {t.settings.title}
        </Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Theme Selection */}
        <GlassCard intensity={90} borderRadius={24}>
          <View style={styles.sectionHeader}>
            <Ionicons name="color-palette-outline" size={20} color={tokens.accent} />
            <Text style={[styles.sectionTitle, { color: tokens.secondaryText }]}>
              {t.settings.theme}
            </Text>
          </View>
          <View style={styles.optionsGrid}>
            {THEME_OPTIONS.map((option) => {
              const active = settings.theme === option.value;
              return (
                <Pressable
                  key={option.value}
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor: active
                        ? tokens.accentSoft
                        : tokens.translucentSurface,
                      borderColor: active ? tokens.accent : tokens.outline,
                    },
                  ]}
                  onPress={() => setTheme(option.value as any)}
                >
                  <Ionicons
                    name={option.icon as any}
                    size={18}
                    color={active ? tokens.accent : tokens.secondaryText}
                  />
                  <Text
                    style={[
                      styles.optionChipLabel,
                      {
                        color: active ? tokens.accent : tokens.primaryText,
                        opacity: active ? 1 : 0.8,
                      },
                    ]}
                  >
                    {
                      t.settings.themeOptions[
                        option.value as keyof typeof t.settings.themeOptions
                      ]
                    }
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Language Selection */}
        <GlassCard intensity={90} borderRadius={24}>
          <View style={styles.sectionHeader}>
            <Ionicons name="language-outline" size={20} color={tokens.accent} />
            <Text style={[styles.sectionTitle, { color: tokens.secondaryText }]}>
              {t.settings.language}
            </Text>
          </View>
          <View style={styles.optionsGrid}>
            {LANGUAGE_OPTIONS.map((option) => {
              const active = settings.language === option.value;
              return (
                <Pressable
                  key={option.value}
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor: active
                        ? tokens.accentSoft
                        : tokens.translucentSurface,
                      borderColor: active ? tokens.accent : tokens.outline,
                    },
                  ]}
                  onPress={() => setLanguage(option.value as any)}
                >
                  <Text style={styles.flagEmoji}>{option.flag}</Text>
                  <Text
                    style={[
                      styles.optionChipLabel,
                      {
                        color: active ? tokens.accent : tokens.primaryText,
                        opacity: active ? 1 : 0.8,
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* App Settings */}
        <GlassCard intensity={85} borderRadius={24} style={{ gap: 20 }}>
          <View style={styles.sectionHeader}>
            <Ionicons name="settings-outline" size={20} color={tokens.accent} />
            <Text style={[styles.sectionTitle, { color: tokens.secondaryText }]}>
              {t.settings.title}
            </Text>
          </View>

          <ToggleRow
            icon="phone-portrait-outline"
            label={t.settings.hapticFeedback}
            description={t.settings.hapticDescription}
            value={settings.haptics}
            onToggle={() => toggleSetting("haptics")}
          />
          <ToggleRow
            icon="volume-high-outline"
            label={t.settings.ambientSound}
            description={t.settings.soundDescription}
            value={settings.sound}
            onToggle={() => toggleSetting("sound")}
          />
          <ToggleRow
            icon="eye-outline"
            label={t.settings.keepAwake}
            description={t.settings.keepAwakeDescription}
            value={settings.keepAwake}
            onToggle={() => toggleSetting("keepAwake")}
          />
          <ToggleRow
            icon="move-outline"
            label={t.settings.reduceMotion}
            description={t.settings.motionDescription}
            value={settings.reduceMotion}
            onToggle={() => toggleSetting("reduceMotion")}
          />
        </GlassCard>

        {/* Danger Zone */}
        <GlassCard
          intensity={70}
          borderRadius={24}
          highlight={false}
          style={{ borderColor: tokens.outline, borderWidth: 1 }}
        >
          <Pressable
            style={styles.resetRow}
            onPress={onReset}
            android_ripple={{ color: tokens.accentSoft }}
          >
            <View style={styles.resetContent}>
              <Ionicons name="trash-outline" size={20} color={tokens.secondaryText} />
              <Text style={[styles.resetLabel, { color: tokens.primaryText }]}>
                {t.settings.resetHistory}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={tokens.mutedText} />
          </Pressable>
        </GlassCard>
      </ScrollView>
    </View>
  );
}

const ToggleRow = ({
  icon,
  label,
  description,
  value,
  onToggle,
}: {
  icon: string;
  label: string;
  description: string;
  value: boolean;
  onToggle: () => void;
}) => {
  const { tokens } = useTheme();
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleContent}>
        <View style={[styles.iconContainer, { backgroundColor: tokens.accentSoft }]}>
          <Ionicons name={icon as any} size={16} color={tokens.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.toggleLabel, { color: tokens.primaryText }]}>{label}</Text>
          <Text style={[styles.toggleDescription, { color: tokens.secondaryText }]}>
            {description}
          </Text>
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ true: tokens.accent, false: tokens.translucentSurface }}
        thumbColor={value ? "#fff" : tokens.mutedText}
        ios_backgroundColor={tokens.translucentSurface}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "Atkinson-Bold",
    fontSize: 28,
    letterSpacing: -0.5,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 120,
    gap: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontFamily: "Atkinson-Bold",
    fontSize: 16,
    letterSpacing: 0.2,
  },
  optionsGrid: {
    flexDirection: "row",
    gap: 12,
  },
  optionChip: {
    flex: 1,
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    gap: 8,
    minHeight: 64,
    justifyContent: "center",
  },
  optionChipLabel: {
    fontFamily: "Atkinson-Bold",
    fontSize: 14,
    textAlign: "center",
  },
  flagEmoji: {
    fontSize: 20,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  toggleContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    flex: 1,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleLabel: {
    fontFamily: "Atkinson-Bold",
    fontSize: 16,
    marginBottom: 4,
  },
  toggleDescription: {
    fontFamily: "Atkinson",
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.8,
  },
  resetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 20,
  },
  resetContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  resetLabel: {
    fontFamily: "Atkinson-Bold",
    fontSize: 16,
  },
});
