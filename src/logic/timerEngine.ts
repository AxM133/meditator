import { PhaseSpec, SessionPlan } from "./types";

export type TimerStatus = "idle" | "running" | "paused" | "completed" | "stopped";

export interface TimerSnapshot {
  status: TimerStatus;
  totalSeconds: number;
  elapsedSeconds: number;
  remainingSeconds: number;
  phaseIndex: number;
  phases: PhaseSpec[];
  currentPhase: PhaseSpec | null;
  phaseElapsedSeconds: number;
  phaseRemainingSeconds: number;
  overallProgress: number;
  phaseProgress: number;
}

export type TimerEvent =
  | { type: "tick"; snapshot: TimerSnapshot }
  | { type: "phase"; snapshot: TimerSnapshot }
  | { type: "complete"; snapshot: TimerSnapshot }
  | { type: "pause"; snapshot: TimerSnapshot }
  | { type: "resume"; snapshot: TimerSnapshot }
  | { type: "stopped"; snapshot: TimerSnapshot };

type Subscriber = (event: TimerEvent) => void;

interface TimerEngineOptions {
  intervalMs?: number;
}

const DEFAULT_INTERVAL = 250;

const expandPhases = (plan: SessionPlan): PhaseSpec[] => {
  if (!plan.repeat || plan.repeat <= 1) {
    return [...plan.phases];
  }
  const result: PhaseSpec[] = [];
  for (let index = 0; index < plan.repeat; index += 1) {
    result.push(
      ...plan.phases.map((phase) => ({
        ...phase,
      })),
    );
  }
  return result;
};

export const createTimerEngine = (
  plan: SessionPlan,
  options: TimerEngineOptions = {},
) => {
  const subscribers = new Set<Subscriber>();
  const phases = expandPhases(plan);
  const totalSeconds = phases.reduce((sum, phase) => sum + phase.seconds, 0);
  const intervalMs = options.intervalMs ?? DEFAULT_INTERVAL;

  let status: TimerStatus = "idle";
  let timer: ReturnType<typeof setInterval> | null = null;
  let elapsedSeconds = 0;
  let phaseIndex = 0;
  let phaseElapsedSeconds = 0;
  let lastTimestamp = 0;
  let msAccumulator = 0;

  const getSnapshot = (): TimerSnapshot => {
    const currentPhase = phases[phaseIndex] ?? null;
    const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);
    const phaseRemainingSeconds =
      currentPhase != null ? Math.max(0, currentPhase.seconds - phaseElapsedSeconds) : 0;
    const overallProgress =
      totalSeconds === 0 ? 1 : Math.min(1, elapsedSeconds / totalSeconds);
    const phaseProgress =
      currentPhase == null || currentPhase.seconds === 0
        ? 1
        : Math.min(1, phaseElapsedSeconds / currentPhase.seconds);

    return {
      status,
      totalSeconds,
      elapsedSeconds,
      remainingSeconds,
      phaseIndex,
      phases,
      currentPhase,
      phaseElapsedSeconds,
      phaseRemainingSeconds,
      overallProgress,
      phaseProgress,
    };
  };

  const emit = (event: TimerEvent) => {
    subscribers.forEach((subscriber) => subscriber(event));
  };

  const clearTimer = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const stopInternal = (nextStatus: TimerStatus) => {
    clearTimer();
    status = nextStatus;
  };

  const advancePhase = () => {
    phaseIndex += 1;
    phaseElapsedSeconds = 0;
    if (phaseIndex >= phases.length) {
      status = "completed";
      emit({ type: "complete", snapshot: getSnapshot() });
      clearTimer();
    } else {
      emit({ type: "phase", snapshot: getSnapshot() });
    }
  };

  const advanceSecond = () => {
    if (status !== "running") {
      return;
    }
    phaseElapsedSeconds += 1;
    elapsedSeconds += 1;
    emit({ type: "tick", snapshot: getSnapshot() });

    const currentPhase = phases[phaseIndex];
    if (currentPhase && phaseElapsedSeconds >= currentPhase.seconds) {
      advancePhase();
    }
  };

  const schedule = () => {
    clearTimer();
    lastTimestamp = Date.now();
    msAccumulator = 0;
    timer = setInterval(() => {
      if (status !== "running") {
        return;
      }
      const now = Date.now();
      msAccumulator += now - lastTimestamp;
      lastTimestamp = now;

      while (msAccumulator >= 1000) {
        msAccumulator -= 1000;
        advanceSecond();
      }
    }, intervalMs);
  };

  const start = () => {
    if (status === "running") {
      return;
    }
    elapsedSeconds = 0;
    phaseIndex = 0;
    phaseElapsedSeconds = 0;
    status = "running";
    emit({ type: "phase", snapshot: getSnapshot() });
    schedule();
  };

  const pause = () => {
    if (status !== "running") {
      return;
    }
    status = "paused";
    clearTimer();
    emit({ type: "pause", snapshot: getSnapshot() });
  };

  const resume = () => {
    if (status !== "paused") {
      return;
    }
    status = "running";
    emit({ type: "resume", snapshot: getSnapshot() });
    schedule();
  };

  const stop = () => {
    stopInternal("stopped");
    emit({ type: "stopped", snapshot: getSnapshot() });
  };

  const skipPhase = () => {
    const currentPhase = phases[phaseIndex];
    if (!currentPhase) {
      return;
    }
    const remaining = currentPhase.seconds - phaseElapsedSeconds;
    elapsedSeconds += remaining;
    advancePhase();
  };

  const subscribe = (subscriber: Subscriber) => {
    subscribers.add(subscriber);
    return () => {
      subscribers.delete(subscriber);
    };
  };

  return {
    start,
    pause,
    resume,
    stop,
    skipPhase,
    subscribe,
    getSnapshot,
  };
};

export type TimerEngine = ReturnType<typeof createTimerEngine>;
