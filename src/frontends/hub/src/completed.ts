import type { ComponentType } from "react";
import type { Demo, DemoProps } from "./catalog";
import { languages, type Language } from "./messages";

export type CompletedStep = {
  title: string;
  stage?: string;
  kind: "input" | "ai" | "rule" | "person" | "result";
  text: string;
  reviewer?: string;
  sources: { label: string; step: string }[];
  data?: unknown;
};

export type CompletedExample = {
  scenarios: Record<string, Record<Language, string>>;
  steps: readonly [string, ...string[]];
  resultStep: string;
  project?: (value: unknown) => unknown;
  Detail?: ComponentType<DemoProps & { id: string; step: CompletedStep }>;
};

export type Run = { caseId: string; runId: string; generatedOn: string; generatedAt?: string };

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown): value is string {
  return typeof value === "string" && !!value.trim();
}

function validStep(value: unknown, prior: ReadonlyMap<string, CompletedStep>): value is CompletedStep {
  return record(value) && text(value.title) && text(value.text) &&
    text(value.kind) && ["input", "ai", "rule", "person", "result"].includes(value.kind) &&
    Array.isArray(value.sources) &&
    (value.kind !== "ai" || text(value.reviewer)) &&
    (value.kind === "input" || value.sources.length > 0) &&
    value.sources.every((source: unknown) =>
      record(source) && text(source.label) && text(source.step) && prior.has(source.step));
}

export function readRuns(value: unknown, demo: Demo): Run[] {
  if (!record(value) || !Array.isArray(value.runs) || !value.runs.length) throw new Error("Missing runs");
  const seen = new Set<string>();
  return value.runs.map((run) => {
    if (!record(run) || !text(run.caseId) || !Object.hasOwn(demo.completed.scenarios, run.caseId) ||
        !text(run.runId) || !/^[A-Za-z0-9_-]+$/.test(run.runId) || seen.has(run.runId) ||
        !text(run.generatedOn) || !/^\d{4}-\d{2}-\d{2}$/.test(run.generatedOn) ||
        new Date(run.generatedOn).toISOString().slice(0, 10) !== run.generatedOn ||
        (run.generatedAt !== undefined && (!text(run.generatedAt) || !run.generatedAt.startsWith(`${run.generatedOn}T`) ||
          !/[+-]\d\d:\d\d$/.test(run.generatedAt) || !Number.isFinite(Date.parse(run.generatedAt))))) {
      throw new Error("Invalid run");
    }
    seen.add(run.runId);
    return { caseId: run.caseId, runId: run.runId, generatedOn: run.generatedOn, generatedAt: run.generatedAt };
  });
}

export function readExample(value: unknown, demo: Demo, run: Run) {
  const { steps, resultStep } = demo.completed;
  if (!record(value) || value.runId !== run.runId || value.generatedOn !== run.generatedOn ||
      value.generatedAt !== run.generatedAt) throw new Error("Unexpected run");
  if (demo.completed.project) value = demo.completed.project(value);
  if (!record(value) || value.schemaVersion !== 1 || value.caseId !== run.caseId ||
      !steps.includes(resultStep) || new Set(steps).size !== steps.length ||
      !record(value.variants)) throw new Error("Incompatible example");

  const views = new Map<string, Map<string, CompletedStep>>();
  for (const language of Object.keys(languages)) {
    const variants = value.variants[language];
    if (!record(variants)) throw new Error("Missing language");
    for (const role of demo.perspectives) {
      const content = variants[role];
      if (!record(content)) throw new Error("Missing perspective");
      const view = new Map<string, CompletedStep>();
      for (const id of steps) {
        const step = content[id];
        // Each source points backwards, so every chain terminates at an input.
        if (!validStep(step, view)) throw new Error("Invalid step");
        view.set(id, step);
      }
      views.set(`${language}:${role}`, view);
    }
  }
  return (language: Language, role: DemoProps["perspective"]) => views.get(`${language}:${role}`)!;
}
