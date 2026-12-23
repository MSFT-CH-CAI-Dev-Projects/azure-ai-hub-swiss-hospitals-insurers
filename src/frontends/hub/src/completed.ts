import type { ComponentType } from "react";
import type { Demo, DemoProps } from "./catalog";
import { languages, type Language } from "./messages";

export type CompletedStep = {
  title: string;
  kind: "input" | "ai" | "rule" | "person" | "result";
  text: string;
  reviewer?: string;
  sources: { label: string; step: string }[];
  data?: unknown;
};

export type CompletedExample = {
  caseId: string;
  steps: readonly [string, ...string[]];
  resultStep: string;
  project?: (value: unknown) => unknown;
  Detail?: ComponentType<DemoProps & { id: string; step: CompletedStep }>;
};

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

export function readExample(value: unknown, demo: Demo) {
  const { steps, caseId, resultStep } = demo.completed;
  if (demo.completed.project) value = demo.completed.project(value);
  if (!record(value) || value.schemaVersion !== 1 || value.caseId !== caseId ||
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
