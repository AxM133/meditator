import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import {
  DEFAULT_PRESETS,
  BreathingPreset,
  BodyScanPreset,
  FocusPreset,
} from "@/logic/presets";
import { SessionPlan } from "@/logic/types";

type ExerciseType = "breathing" | "body-scan" | "focus";

interface SessionRecord {
  id: string;
  exercise: ExerciseType;
  minutes: number;
  completedAt: string;
  planName: string;
}

type ThemePreference = "system" | "dark" | "light";
type Language = "en" | "ru";

interface AppSettings {
  theme: ThemePreference;
  language: Language;
  haptics: boolean;
  sound: boolean;
  reduceMotion: boolean;
  keepAwake: boolean;
}

interface PresetState {
  breathingPresets: BreathingPreset[];
  bodyScanPreset: BodyScanPreset;
  focusPreset: FocusPreset;
  customBreathingPresets: BreathingPreset[];
}

interface StatsState {
  todayMinutes: number;
  totalMinutes: number;
  streak: number;
  lastSession?: SessionRecord;
}

interface LastUsedState {
  exercise?: ExerciseType;
  presetId?: string;
}

interface StoreState {
  presets: PresetState;
  settings: AppSettings;
  stats: StatsState;
  history: SessionRecord[];
  lastUsed: LastUsedState;
  hydrateCompleted: boolean;
  actions: {
    setTheme: (theme: ThemePreference) => void;
    setLanguage: (language: Language) => void;
    toggleSetting: (key: keyof AppSettings) => void;
    saveBreathingPreset: (preset: BreathingPreset) => void;
    removeBreathingPreset: (id: string) => void;
    updateBodyScanPreset: (preset: BodyScanPreset) => void;
    updateFocusPreset: (preset: FocusPreset) => void;
    logSession: (input: {
      exercise: ExerciseType;
      minutes: number;
      plan?: SessionPlan;
    }) => SessionRecord | undefined;
    setLastUsed: (value: LastUsedState) => void;
    markHydrated: () => void;
    resetHistory: () => void;
  };
}

const formatDate = (value: Date): string => value.toISOString().split("T")[0]!;

const addDays = (date: Date, days: number): Date => {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
};

const calculateStreak = (records: SessionRecord[]): number => {
  if (records.length === 0) {
    return 0;
  }
  const sorted = [...records].sort(
    (left, right) =>
      new Date(right.completedAt).getTime() - new Date(left.completedAt).getTime(),
  );

  const today = new Date();
  const todayKey = formatDate(today);

  let streak = 0;
  let cursorDay: string | undefined;

  for (const record of sorted) {
    if (record.minutes < 3) {
      continue;
    }
    const recordDay = record.completedAt.split("T")[0]!;

    if (cursorDay == null) {
      if (recordDay === todayKey) {
        streak += 1;
        cursorDay = todayKey;
        continue;
      }

      const yesterday = formatDate(addDays(today, -1));
      if (recordDay === yesterday) {
        streak += 1;
        cursorDay = recordDay;
        continue;
      }
      break;
    }

    if (recordDay === cursorDay) {
      continue;
    }

    const expected = formatDate(addDays(new Date(cursorDay), -1));
    if (recordDay === expected) {
      streak += 1;
      cursorDay = recordDay;
      continue;
    }

    break;
  }

  return streak;
};

const calculateTodayMinutes = (records: SessionRecord[]): number => {
  const today = formatDate(new Date());
  return records
    .filter((record) => record.completedAt.startsWith(today))
    .reduce((sum, record) => sum + record.minutes, 0);
};

const store = create<StoreState>()(
  persist(
    (set, get) => ({
      presets: {
        breathingPresets: [...DEFAULT_PRESETS.breathing],
        bodyScanPreset: { ...DEFAULT_PRESETS.bodyScan },
        focusPreset: { ...DEFAULT_PRESETS.focus },
        customBreathingPresets: [],
      },
      settings: {
        theme: "system",
        language: "en",
        haptics: true,
        sound: true,
        reduceMotion: false,
        keepAwake: false,
      },
      stats: {
        todayMinutes: 0,
        totalMinutes: 0,
        streak: 0,
      },
      history: [],
      lastUsed: {},
      hydrateCompleted: false,
      actions: {
        setTheme: (theme) =>
          set((state) => ({
            settings: {
              ...state.settings,
              theme,
            },
          })),
        setLanguage: (language) =>
          set((state) => ({
            settings: {
              ...state.settings,
              language,
            },
          })),
        toggleSetting: (key) =>
          set((state) => ({
            settings: {
              ...state.settings,
              [key]: !state.settings[key],
            },
          })),
        saveBreathingPreset: (preset) =>
          set((state) => {
            const existingIndex = state.presets.customBreathingPresets.findIndex(
              (item) => item.id === preset.id,
            );
            const nextCustom =
              existingIndex >= 0
                ? state.presets.customBreathingPresets.map((item, index) =>
                    index === existingIndex ? preset : item,
                  )
                : [...state.presets.customBreathingPresets, preset];
            return {
              presets: {
                ...state.presets,
                customBreathingPresets: nextCustom,
              },
            };
          }),
        removeBreathingPreset: (id) =>
          set((state) => ({
            presets: {
              ...state.presets,
              customBreathingPresets: state.presets.customBreathingPresets.filter(
                (preset) => preset.id !== id,
              ),
            },
          })),
        updateBodyScanPreset: (preset) =>
          set((state) => ({
            presets: {
              ...state.presets,
              bodyScanPreset: { ...preset },
            },
          })),
        updateFocusPreset: (preset) =>
          set((state) => ({
            presets: {
              ...state.presets,
              focusPreset: { ...preset },
            },
          })),
        logSession: ({ exercise, minutes, plan }) => {
          const record: SessionRecord = {
            id: `${Date.now()}`,
            exercise,
            minutes,
            completedAt: new Date().toISOString(),
            planName: plan?.name ?? exercise,
          };

          set((state) => {
            const history = [record, ...state.history].slice(0, 120);
            const totalMinutes = state.stats.totalMinutes + Math.round(minutes * 10) / 10;
            const todayMinutes = calculateTodayMinutes(history);
            return {
              history,
              stats: {
                todayMinutes,
                totalMinutes,
                streak: calculateStreak(history),
                lastSession: record,
              },
              lastUsed: {
                exercise,
                presetId: plan?.meta?.presetId,
              },
            };
          });

          return record;
        },
        setLastUsed: (value) =>
          set(() => ({
            lastUsed: { ...value },
          })),
        markHydrated: () =>
          set(() => ({
            hydrateCompleted: true,
          })),
        resetHistory: () =>
          set(() => ({
            history: [],
            stats: {
              todayMinutes: 0,
              totalMinutes: 0,
              streak: 0,
            },
          })),
      },
    }),
    {
      name: "meditator-store",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.actions.markHydrated();
        }
      },
    },
  ),
);

export const useAppStore = store;
export type { SessionRecord, ThemePreference };
