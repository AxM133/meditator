export type Phase =
  | "inhale"
  | "hold"
  | "exhale"
  | "rest"
  | "scan-region"
  | "focus"
  | "break";

export interface PhaseSpec {
  type: Phase;
  seconds: number;
  label?: string;
}

export interface SessionPlanMeta {
  exercise: "breathing" | "body-scan" | "focus";
  presetId?: string;
  minutes?: number;
}

export interface SessionPlan {
  name: string;
  phases: PhaseSpec[];
  repeat?: number;
  meta?: SessionPlanMeta;
}
