## Meditator – Minimal Liquid Glass Meditation App

Meditator is an Expo (SDK 52) React Native app that brings a liquid glass aesthetic to a focused meditation experience. It supports breathing patterns, body scans, and mindful focus sessions with BlurView layers, soft gradients, subtle particle motion, and haptic/audio guidance.

### Requirements
- Node.js 18+
- npm 9+ (or yarn/pnpm)
- Xcode with Command Line Tools + CocoaPods
- iOS simulator or device

### Getting Started
```bash
npm install
npx expo prebuild -p ios
npx pod-install
npx expo run:ios
```

To run the Jest suite:
```bash
npm test
```

For linting and type checks:
```bash
npm run lint
npm run typecheck
```

To clear the Metro cache:
```bash
npm run clean:metro
```

### Project Structure
```
src/
  app/                Expo Router routes (tabs, exercises, stats, settings)
  components/         Glass cards, progress ring, particles, timer controls, sheet
  hooks/              Accessibility helpers (reduce motion)
  logic/              Timer engine, presets, shared types
  state/              Zustand store with AsyncStorage persistence
  theme/              Token definitions + hook
assets/
  fonts/              Atkinson Hyperlegible font files
  sounds/             ambient.mp3 (looping bed)
```

### Core Features
- **Breathing**: configurable patterns (Box, 4-7-8, custom). Bubble animation, haptics per phase, looping ambient sound.
- **Body Scan**: timed regions with adjustable durations, gentle glow indicator.
- **Focus Timer**: mindful Pomodoro cycles with optional transition breaths.
- **Dashboard**: liquid glass stat cards, streak tracking, quick-start shortcuts with particle background.
- **History & Settings**: streak details, totals, toggle haptics, sound, keep-awake, reduce motion, and theme (system/dark/light).

The timer engine drives all modes, emitting tick/phase/complete events. Sessions log to AsyncStorage with streak math (≥3 minutes counts toward the streak).

### Theming & Accessibility
- Automatic dark mode with optional manual override.
- Glassmorphism via BlurView and gradients, respecting system tint.
- ParticleField respects Reduce Motion (either system or in-app toggle).
- VoiceOver-friendly labels and large-text-friendly layout spacing.
- Haptics gracefully degrade if unavailable.

### Adding Presets or Exercises

#### New Breathing Preset
1. Add the preset data inside `DEFAULT_PRESETS.breathing` in `src/logic/presets.ts`.
2. If the preset should be user-selectable by default on the breathing screen, no further changes are required.

#### New Exercise Type
1. Create a plan generator that returns a `SessionPlan` (`src/logic/types.ts`).
2. Reuse `createTimerEngine` to produce ticks/phase events.
3. Add a route under `src/app/exercise/...` and wire it into navigation (e.g., Home quick start, stats logging via `useAppStore().actions.logSession`).
4. Provide a settings sheet if the exercise requires user configuration; persist custom presets through the zustand store.

### Notes
- Ambient audio is included as a ten-second silent MP3 to avoid licensing issues—replace `assets/sounds/ambient.mp3` with any loopable sound if desired.
- Fonts use the open-source Atkinson Hyperlegible family; to add more weights, include the TTF in `assets/fonts` and register it in `src/app/_layout.tsx`.

Enjoy your calm build!

### Expo Dev Runbook
```bash
npm install
npx expo install react react-native react-native-gesture-handler react-native-reanimated react-native-safe-area-context react-native-screens react-native-svg expo-blur expo-haptics expo-keep-awake expo-linear-gradient @react-native-async-storage/async-storage expo-router
npx expo start
# press "i" to open iOS Simulator

# Optional native run
npx expo prebuild -p ios
npx pod-install
npx expo run:ios
```
