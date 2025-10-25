import { useEffect } from "react";

// Import useAppStore at the top
import { useAppStore } from "@/state/store";

export type Language = "en" | "ru";

export interface Translations {
  // Common
  common: {
    back: string;
    cancel: string;
    confirm: string;
    reset: string;
    save: string;
    close: string;
    start: string;
    pause: string;
    resume: string;
    restart: string;
    stop: string;
    next: string;
    previous: string;
    done: string;
    continue: string;
  };

  // Navigation
  navigation: {
    home: string;
    settings: string;
    stats: string;
    exercises: string;
  };

  // Home screen
  home: {
    title: string;
    subtitle: string;
    today: string;
    quickStart: string;
    exercises: string;
    minutes: string;
    streak: string;
    total: string;
    lastSession: string;
    lastSessionTime: string;
    lastSessionDuration: string;
    lastSessionPlan: string;
  };

  // Settings
  settings: {
    title: string;
    theme: string;
    language: string;
    hapticFeedback: string;
    hapticDescription: string;
    ambientSound: string;
    soundDescription: string;
    keepAwake: string;
    keepAwakeDescription: string;
    reduceMotion: string;
    motionDescription: string;
    resetHistory: string;
    resetConfirmTitle: string;
    resetConfirmMessage: string;
    themeOptions: {
      system: string;
      dark: string;
      light: string;
    };
    languageOptions: {
      en: string;
      ru: string;
    };
  };

  // Exercises
  exercises: {
    breathing: string;
    breathingDescription: string;
    bodyScan: string;
    bodyScanDescription: string;
    focus: string;
    focusDescription: string;
  };

  // Breathing exercise
  breathing: {
    title: string;
    subtitle: string;
    inhale: string;
    hold: string;
    exhale: string;
    rest: string;
    phase: string;
    of: string;
    cycles: string;
    minutes: string;
    seconds: string;
    startSession: string;
    pauseSession: string;
    resumeSession: string;
    endSession: string;
    sessionComplete: string;
    sessionCompleteMessage: string;
  };

  // Body scan exercise
  bodyScan: {
    title: string;
    subtitle: string;
    regions: string;
    duration: string;
    totalDuration: string;
    startSession: string;
    pauseSession: string;
    resumeSession: string;
    endSession: string;
    sessionComplete: string;
    sessionCompleteMessage: string;
    currentRegion: string;
    nextRegion: string;
  };

  // Focus exercise
  focus: {
    title: string;
    subtitle: string;
    work: string;
    shortBreak: string;
    longBreak: string;
    cycles: string;
    workDuration: string;
    shortBreakDuration: string;
    longBreakDuration: string;
    startSession: string;
    pauseSession: string;
    resumeSession: string;
    endSession: string;
    sessionComplete: string;
    sessionCompleteMessage: string;
    currentCycle: string;
    nextPhase: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    common: {
      back: "Back",
      cancel: "Cancel",
      confirm: "Confirm",
      reset: "Reset",
      save: "Save",
      close: "Close",
      start: "Start",
      pause: "Pause",
      resume: "Resume",
      restart: "Restart",
      stop: "Stop",
      next: "Next",
      previous: "Previous",
      done: "Done",
      continue: "Continue",
    },
    navigation: {
      home: "Home",
      settings: "Settings",
      stats: "Stats",
      exercises: "Exercises",
    },
    home: {
      title: "Meditator",
      subtitle: "Center yourself with mindful breathing and gentle focus.",
      today: "Today",
      quickStart: "Quick start",
      exercises: "Exercises",
      minutes: "Minutes",
      streak: "Streak",
      total: "Total",
      lastSession: "Last session",
      lastSessionTime: "Last session",
      lastSessionDuration: "min",
      lastSessionPlan: "plan",
    },
    settings: {
      title: "Settings",
      theme: "Theme",
      language: "Language",
      hapticFeedback: "Haptic feedback",
      hapticDescription: "Phase changes use gentle haptics.",
      ambientSound: "Ambient sound",
      soundDescription: "Loop a calm background layer during sessions.",
      keepAwake: "Keep awake",
      keepAwakeDescription: "Prevent screen from sleeping in sessions.",
      reduceMotion: "Reduce motion",
      motionDescription: "Simplify animations and disable particles.",
      resetHistory: "Reset history",
      resetConfirmTitle: "Reset history",
      resetConfirmMessage: "This will clear your session history and stats. Continue?",
      themeOptions: {
        system: "System",
        dark: "Dark",
        light: "Light",
      },
      languageOptions: {
        en: "English",
        ru: "Русский",
      },
    },
    exercises: {
      breathing: "Breathing",
      breathingDescription: "Guided patterns with haptics and ambient sound.",
      bodyScan: "Body Scan",
      bodyScanDescription: "Slowly release tension through each region.",
      focus: "Focus Timer",
      focusDescription: "Mindful Pomodoro cycles with gentle transitions.",
    },
    breathing: {
      title: "Breathing",
      subtitle: "Follow the gentle rhythm",
      inhale: "Inhale",
      hold: "Hold",
      exhale: "Exhale",
      rest: "Rest",
      phase: "Phase",
      of: "of",
      cycles: "cycles",
      minutes: "min",
      seconds: "s",
      startSession: "Start Session",
      pauseSession: "Pause",
      resumeSession: "Resume",
      endSession: "End Session",
      sessionComplete: "Session Complete",
      sessionCompleteMessage: "Great work! You've completed your breathing session.",
    },
    bodyScan: {
      title: "Body Scan",
      subtitle: "Release tension through each region",
      regions: "regions",
      duration: "Duration",
      totalDuration: "Total duration",
      startSession: "Start Session",
      pauseSession: "Pause",
      resumeSession: "Resume",
      endSession: "End Session",
      sessionComplete: "Session Complete",
      sessionCompleteMessage: "Well done! You've completed your body scan session.",
      currentRegion: "Current region",
      nextRegion: "Next region",
    },
    focus: {
      title: "Focus Timer",
      subtitle: "Mindful work and rest cycles",
      work: "Work",
      shortBreak: "Short Break",
      longBreak: "Long Break",
      cycles: "cycles",
      workDuration: "Work duration",
      shortBreakDuration: "Short break duration",
      longBreakDuration: "Long break duration",
      startSession: "Start Session",
      pauseSession: "Pause",
      resumeSession: "Resume",
      endSession: "End Session",
      sessionComplete: "Session Complete",
      sessionCompleteMessage: "Excellent! You've completed your focus session.",
      currentCycle: "Current cycle",
      nextPhase: "Next phase",
    },
  },
  ru: {
    common: {
      back: "Назад",
      cancel: "Отмена",
      confirm: "Подтвердить",
      reset: "Сбросить",
      save: "Сохранить",
      close: "Закрыть",
      start: "Начать",
      pause: "Пауза",
      resume: "Продолжить",
      restart: "Перезапустить",
      stop: "Остановить",
      next: "Далее",
      previous: "Назад",
      done: "Готово",
      continue: "Продолжить",
    },
    navigation: {
      home: "Главная",
      settings: "Настройки",
      stats: "Статистика",
      exercises: "Упражнения",
    },
    home: {
      title: "Медитатор",
      subtitle: "Сосредоточьтесь с осознанным дыханием и мягким фокусом.",
      today: "Сегодня",
      quickStart: "Быстрый старт",
      exercises: "Упражнения",
      minutes: "Минуты",
      streak: "Серия",
      total: "Всего",
      lastSession: "Последняя сессия",
      lastSessionTime: "Последняя сессия",
      lastSessionDuration: "мин",
      lastSessionPlan: "план",
    },
    settings: {
      title: "Настройки",
      theme: "Тема",
      language: "Язык",
      hapticFeedback: "Тактильная обратная связь",
      hapticDescription: "Смена фаз использует мягкую вибрацию.",
      ambientSound: "Фоновый звук",
      soundDescription: "Воспроизводить спокойный фоновый слой во время сессий.",
      keepAwake: "Не выключать экран",
      keepAwakeDescription: "Предотвращать засыпание экрана во время сессий.",
      reduceMotion: "Уменьшить анимации",
      motionDescription: "Упростить анимации и отключить частицы.",
      resetHistory: "Сбросить историю",
      resetConfirmTitle: "Сбросить историю",
      resetConfirmMessage: "Это очистит историю ваших сессий и статистику. Продолжить?",
      themeOptions: {
        system: "Системная",
        dark: "Темная",
        light: "Светлая",
      },
      languageOptions: {
        en: "English",
        ru: "Русский",
      },
    },
    exercises: {
      breathing: "Дыхание",
      breathingDescription:
        "Направленные паттерны с тактильной обратной связью и фоновым звуком.",
      bodyScan: "Сканирование тела",
      bodyScanDescription: "Медленно снимайте напряжение в каждой области.",
      focus: "Таймер фокуса",
      focusDescription: "Осознанные циклы работы и отдыха с мягкими переходами.",
    },
    breathing: {
      title: "Дыхание",
      subtitle: "Следуйте мягкому ритму",
      inhale: "Вдох",
      hold: "Задержка",
      exhale: "Выдох",
      rest: "Отдых",
      phase: "Фаза",
      of: "из",
      cycles: "циклов",
      minutes: "мин",
      seconds: "с",
      startSession: "Начать сессию",
      pauseSession: "Пауза",
      resumeSession: "Продолжить",
      endSession: "Завершить сессию",
      sessionComplete: "Сессия завершена",
      sessionCompleteMessage: "Отличная работа! Вы завершили дыхательную сессию.",
    },
    bodyScan: {
      title: "Сканирование тела",
      subtitle: "Снимайте напряжение в каждой области",
      regions: "областей",
      duration: "Длительность",
      totalDuration: "Общая длительность",
      startSession: "Начать сессию",
      pauseSession: "Пауза",
      resumeSession: "Продолжить",
      endSession: "Завершить сессию",
      sessionComplete: "Сессия завершена",
      sessionCompleteMessage: "Молодец! Вы завершили сессию сканирования тела.",
      currentRegion: "Текущая область",
      nextRegion: "Следующая область",
    },
    focus: {
      title: "Таймер фокуса",
      subtitle: "Осознанные циклы работы и отдыха",
      work: "Работа",
      shortBreak: "Короткий перерыв",
      longBreak: "Длинный перерыв",
      cycles: "циклов",
      workDuration: "Длительность работы",
      shortBreakDuration: "Длительность короткого перерыва",
      longBreakDuration: "Длительность длинного перерыва",
      startSession: "Начать сессию",
      pauseSession: "Пауза",
      resumeSession: "Продолжить",
      endSession: "Завершить сессию",
      sessionComplete: "Сессия завершена",
      sessionCompleteMessage: "Превосходно! Вы завершили сессию фокуса.",
      currentCycle: "Текущий цикл",
      nextPhase: "Следующая фаза",
    },
  },
};

export const useTranslation = () => {
  const fallbackLanguage: Language = "en";
  const language = useAppStore((state) => state.settings.language) as string;
  const setLanguage = useAppStore((state) => state.actions.setLanguage);

  const isSupportedLanguage = language in translations;
  const activeLanguage = (isSupportedLanguage
    ? language
    : fallbackLanguage) as Language;

  useEffect(() => {
    if (!isSupportedLanguage && typeof setLanguage === "function") {
      setLanguage(fallbackLanguage);
    }
  }, [isSupportedLanguage, setLanguage]);

  return translations[activeLanguage];
};
