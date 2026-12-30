import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DemoProps } from "../catalog";
import {
  casesUrl, checkView, payload, request, RequestError, type Attachment, type Decision, type LiveCase,
  type Study, type Update, type View,
} from "./api";

type Action = { review: Decision } | { attach: true; file?: File } | { confirm: true };
type Job = "analysing" | "presenting" | "checking" | "study";

export function useCase(caseId: string, { language, perspective }: DemoProps) {
  const [state, setState] = useState<LiveCase>();
  const [pending, setPending] = useState<Job>();
  const [started, setStarted] = useState<Date>();
  const [error, setError] = useState<RequestError>();
  const [stale, markStale] = useState(false);
  const [failedView, setFailedView] = useState<string>();
  const current = useRef<{ job: Job; controller: AbortController } | null>(null);
  const selectedStudy = useRef<Attachment | undefined>(undefined);
  const contextKey = `${language}:${perspective}`;
  const path = `${casesUrl}/${caseId}`;

  useLayoutEffect(() => {
    setPending(undefined);
    return () => current.current?.controller.abort();
  }, []);
  useLayoutEffect(() => {
    // Finish a physician's in-flight change before preparing a different view.
    if (current.current?.job === "presenting") {
      current.current.controller.abort();
      setPending(undefined);
    }
  }, [contextKey]);

  async function run(job: Job, execute: (signal: AbortSignal) => Promise<LiveCase>) {
    current.current?.controller.abort();
    const controller = new AbortController();
    current.current = { job, controller };
    setPending(job);
    setError(undefined);
    try {
      const next = await execute(controller.signal);
      if (!controller.signal.aborted) {
        setState(next);
        setFailedView(undefined);
        if (job === "analysing") markStale(false);
      }
    } catch (e) {
      if (!controller.signal.aborted) {
        if (e instanceof RequestError && e.code === "stale") markStale(true);
        if (job === "presenting") setFailedView(contextKey);
        setError(e instanceof RequestError ? e : new RequestError("failed"));
      }
    } finally {
      if (!controller.signal.aborted) {
        current.current = null;
        setPending(undefined);
      }
    }
  }

  function analyse() {
    setStarted(new Date());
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
      const attachment = selectedStudy.current ?? state?.attachment;
      return { snapshot, reviews: attachment === state?.attachment ? reviews :
        reviews.filter((r) => r.decision.findingId !== "B:publication"), attachment, confirmed: false };
    });
  }

  const view = state?.view?.language === language && state.view.perspective === perspective
    ? state.view : undefined;
  useEffect(() => {
    if (!state || view || pending || stale || error?.code === "forbidden" || failedView === contextKey) return;
    void run("presenting", async (signal) => {
      const context = { language, perspective };
      const translated = await request<View>(`${path}/present`, signal, payload(state, context));
      checkView(translated, state, context);
      return { ...state, view: translated };
    });
  }, [state, view, language, perspective, path, pending, failedView, contextKey, stale]);

  function change(action: Action) {
    if (!state || !view || pending || stale || perspective !== "hospital") return;
    if (state.confirmed) setState({ ...state, confirmed: false });
    void run("attach" in action ? "study" : "checking", async (signal) => {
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
        signal.throwIfAborted();
        setPending("checking");
        next.attachment = { file, study };
        selectedStudy.current = next.attachment;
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
  return { state, view: stale ? undefined : view, pending, started,
    error: view && failedView && error?.code === "failed" && !stale ? undefined : error,
    change, analyse, stale, retry: () => setFailedView(undefined) };
}
