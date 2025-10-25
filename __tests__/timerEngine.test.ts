import { createTimerEngine } from "@/logic/timerEngine";
import type { SessionPlan } from "@/logic/types";

jest.useFakeTimers();

const buildPlan = (): SessionPlan => ({
  name: "Test Plan",
  phases: [
    { type: "inhale", seconds: 2, label: "In" },
    { type: "hold", seconds: 1, label: "Hold" },
    { type: "exhale", seconds: 2, label: "Out" },
  ],
});

describe("timerEngine", () => {
  it("emits phases in sequence and completes", () => {
    const plan = buildPlan();
    const engine = createTimerEngine(plan, { intervalMs: 5 });
    const phases: (string | null)[] = [];
    let completed = false;

    engine.subscribe((event) => {
      if (event.type === "phase") {
        phases.push(event.snapshot.currentPhase?.type ?? null);
      }
      if (event.type === "complete") {
        completed = true;
      }
    });

    engine.start();
    jest.advanceTimersByTime(5000);

    expect(phases).toEqual(["inhale", "hold", "exhale"]);
    expect(completed).toBe(true);
    engine.stop();
  });

  it("supports skipping to next phase", () => {
    const plan = buildPlan();
    const engine = createTimerEngine(plan, { intervalMs: 5 });
    const captured: string[] = [];

    engine.subscribe((event) => {
      if (event.type === "phase" && event.snapshot.currentPhase) {
        captured.push(event.snapshot.currentPhase.type);
      }
    });

    engine.start();
    jest.advanceTimersByTime(1200);
    engine.skipPhase();
    jest.advanceTimersByTime(3000);

    expect(captured).toContain("hold");
    expect(captured).toContain("exhale");
    engine.stop();
  });
});
