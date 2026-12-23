import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DemoProps } from "../catalog";
import {
  casesUrl, checkView, payload, request, RequestError, type Decision, type LiveCase,
  type Study, type Update, type View,
} from "./api";

type Action = { review: Decision } | { attach: true; file?: File } | { confirm: true };
type Job = "analysing" | "presenting" | "checking";

export function useCase(caseId: string, { language, perspective }: DemoProps) {
  const [state, setState] = useState<LiveCase>();
  const [pending, setPending] = useState<Job>();
  const [error, setError] = useState<RequestError>();
  const [stale, markStale] = useState(false);
  const [retry, setRetry] = useState(0);
  const current = useRef<AbortController | null>(null);
  const path = `${casesUrl}/${caseId}`;

  useLayoutEffect(() => {
    setPending(undefined);
    return () => current.current?.abort();
  }, [language, perspective]);

  async function run(job: Job, execute: (signal: AbortSignal) => Promise<LiveCase>) {
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    setPending(job);
    setError(undefined);
    try {
      const next = await execute(controller.signal);
      if (!controller.signal.aborted) setState(next);
    } catch (e) {
      if (!controller.signal.aborted) {
        if (e instanceof RequestError && e.code === "stale") markStale(true);
        setError(e instanceof RequestError ? e : new RequestError("failed"));
      }
    } finally {
      if (!controller.signal.aborted) setPending(undefined);
    }
  }

  function analyse() {
    void run("analysing", async (signal) => {
      const { snapshot } = await request<Pick<LiveCase, "snapshot">>(
        `${path}/analyse`, signal, { language, perspective },
      );
      if (snapshot.caseId !== caseId || snapshot.findings.length !== 11) throw new RequestError("failed");
      const previous = state?.snapshot;
      const reviews = previous && previous.fixtureVersion === snapshot.fixtureVersion &&
        previous.checklistVersion === snapshot.checklistVersion
        ? state.reviews.filter(({ decision }) => {
          const index = previous.findings.findIndex((row) => row.findingId === decision.findingId);
          return index >= 0 && JSON.stringify(previous.findings[index]) === JSON.stringify(snapshot.findings[index]);
        }) : [];
      markStale(false);
      return { snapshot, reviews, attachment: state?.attachment, confirmed: false };
    });
  }

  const view = state?.view?.language === language && state.view.perspective === perspective
    ? state.view : undefined;
  useEffect(() => {
    if (!state || view || stale || error?.code === "forbidden") return;
    void run("presenting", async (signal) => {
      const context = { language, perspective };
      const translated = await request<View>(`${path}/present`, signal, payload(state, context));
      checkView(translated, state, context);
      return { ...state, view: translated };
    });
  }, [state, view, language, perspective, path, retry, stale]);

  function change(action: Action) {
    if (!state || !view || pending || stale || perspective !== "hospital") return;
    void run("checking", async (signal) => {
      const next = { ...state, confirmed: "confirm" in action };
      if ("review" in action) {
        const decision = action.review;
        next.reviews = [
          ...state.reviews.filter((r) => r.decision.findingId !== decision.findingId),
          { decision, time: new Date() },
        ];
      } else if ("attach" in action) {
        const { file } = action;
        if (file && (!file.size || file.size > 2 * 1024 * 1024)) throw new RequestError("invalidPdf");
        const { study } = await request<{ study: Study | null }>(`${path}/study`, signal, file ?? { key: "study.pdf" });
        next.attachment = { file, study };
        next.reviews = state.reviews.filter((r) => r.decision.findingId !== "B:publication");
      }
      const { updates } = await request<{ updates: Update[] }>(
        `${path}/review`, signal, payload(next, { language, perspective }),
      );
      if (updates.length !== view.findings.length) throw new RequestError("failed");
      const findings = view.findings.map((row, i) => {
        if (updates[i]?.findingId !== row.findingId) throw new RequestError("failed");
        return { ...row, ...updates[i] };
      });
      return { ...next, view: { ...view, findings } };
    });
  }
  return { state, view: stale ? undefined : view, pending, error, change, analyse, stale,
    retry: () => setRetry((n) => n + 1) };
}
