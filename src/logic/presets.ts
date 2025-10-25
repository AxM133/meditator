import { PhaseSpec, SessionPlan } from "./types";

export interface BreathingPreset {
  id: string;
  label: string;
  inhale: number;
  hold: number;
  exhale: number;
  rest: number;
  minutes: number;
}

export interface BodyScanPreset {
  regions: string[];
  secondsPerRegion: number;
}

export interface FocusPreset {
  focusMin: number;
  breakMin: number;
  cycles: number;
  transitionBreathSeconds?: number;
}

export interface CustomBreathingConfig
  extends Omit<BreathingPreset, "id" | "label" | "minutes"> {
  minutes: number;
  label?: string;
}

export const DEFAULT_PRESETS: {
  breathing: BreathingPreset[];
  bodyScan: BodyScanPreset;
  focus: FocusPreset;
} = {
  breathing: [
    {
      id: "box",
      label: "Box 4-4-4-4",
      inhale: 4,
      hold: 4,
      exhale: 4,
      rest: 4,
      minutes: 5,
    },
    {
      id: "478",
      label: "4-7-8",
      inhale: 4,
      hold: 7,
      exhale: 8,
      rest: 0,
      minutes: 4,
    },
  ],
  bodyScan: {
    regions: [
      "Head",
      "Neck",
      "Shoulders",
      "Arms",
      "Chest",
      "Abdomen",
      "Back",
      "Hips",
      "Legs",
      "Feet",
    ],
    secondsPerRegion: 20,
  },
  focus: {
    focusMin: 25,
    breakMin: 5,
    cycles: 4,
    transitionBreathSeconds: 6,
  },
};

const PHASE_LABELS: Record<PhaseSpec["type"], string> = {
  inhale: "Inhale",
  hold: "Hold",
  exhale: "Exhale",
  rest: "Rest",
  "scan-region": "Scan",
  focus: "Focus",
  break: "Break",
};

const secondsFromMinutes = (minutes: number): number =>
  Math.max(1, Math.round(minutes * 60));

export const createBreathingPlan = (
  preset: BreathingPreset | CustomBreathingConfig,
  opts?: { minutes?: number },
): SessionPlan => {
  const targetSeconds = secondsFromMinutes(opts?.minutes ?? preset.minutes);
  const pattern: Pick<PhaseSpec, "type" | "seconds">[] = [
    { type: "inhale" as const, seconds: preset.inhale },
    { type: "hold" as const, seconds: preset.hold },
    { type: "exhale" as const, seconds: preset.exhale },
    { type: "rest" as const, seconds: preset.rest },
  ].filter((phase) => phase.seconds > 0);

  const phases: PhaseSpec[] = [];
  let accumulated = 0;

  while (accumulated < targetSeconds) {
    for (const segment of pattern) {
      if (accumulated >= targetSeconds) {
        break;
      }
      const remaining = targetSeconds - accumulated;
      const seconds = Math.min(segment.seconds, remaining);
      if (seconds <= 0) {
        continue;
      }
      phases.push({
        type: segment.type,
        seconds,
        label: PHASE_LABELS[segment.type],
      });
      accumulated += seconds;
    }
  }

  const minutes = Math.round((accumulated / 60) * 10) / 10;

  return {
    name: preset.label ?? "Custom Breathing",
    phases,
    meta: {
      exercise: "breathing",
      presetId: "id" in preset ? preset.id : undefined,
      minutes,
    },
  };
};

export const createBodyScanPlan = (
  preset: BodyScanPreset = DEFAULT_PRESETS.bodyScan,
  totalMinutes?: number,
): SessionPlan => {
  const secondsPerRegion =
    totalMinutes != null
      ? Math.max(5, Math.floor(secondsFromMinutes(totalMinutes) / preset.regions.length))
      : preset.secondsPerRegion;

  const phases: PhaseSpec[] = preset.regions.map((region) => ({
    type: "scan-region",
    seconds: secondsPerRegion,
    label: region,
  }));

  const minutes = Math.round(((secondsPerRegion * preset.regions.length) / 60) * 10) / 10;

  return {
    name: "Body Scan",
    phases,
    meta: {
      exercise: "body-scan",
      minutes,
    },
  };
};

export const createFocusPlan = (
  preset: FocusPreset = DEFAULT_PRESETS.focus,
  opts?: { cycles?: number; focusMin?: number; breakMin?: number },
): SessionPlan => {
  const focusSeconds = secondsFromMinutes(opts?.focusMin ?? preset.focusMin);
  const breakSeconds = secondsFromMinutes(opts?.breakMin ?? preset.breakMin);
  const cycles = opts?.cycles ?? preset.cycles;
  const microBreath = preset.transitionBreathSeconds ?? 0;

  const phases: PhaseSpec[] = [];

  for (let cycle = 0; cycle < cycles; cycle += 1) {
    phases.push({
      type: "focus",
      seconds: focusSeconds,
      label: `Focus ${cycle + 1}`,
    });

    const isLastCycle = cycle === cycles - 1;

    if (!isLastCycle) {
      if (microBreath > 0) {
        const inhale = Math.round(microBreath / 2);
        const exhale = microBreath - inhale;
        if (inhale > 0) {
          phases.push({ type: "inhale", seconds: inhale, label: "Transition" });
        }
        if (exhale > 0) {
          phases.push({ type: "exhale", seconds: exhale, label: "Transition" });
        }
      }
      phases.push({
        type: "break",
        seconds: breakSeconds,
        label: `Break ${cycle + 1}`,
      });
    }
  }

  const totalSeconds = phases.reduce((sum, phase) => sum + phase.seconds, 0);
  const minutes = Math.round((totalSeconds / 60) * 10) / 10;

  return {
    name: "Focus Timer",
    phases,
    meta: {
      exercise: "focus",
      minutes,
    },
  };
};
