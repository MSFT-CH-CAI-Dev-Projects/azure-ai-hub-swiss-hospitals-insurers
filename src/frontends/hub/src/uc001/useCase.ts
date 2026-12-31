import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DemoProps } from "../catalog";
import {
  casesUrl, checkView, eligibleRows, payload, request, RequestError, type Attachment, type Decision, type LiveCase,
  type Edit, type Study, type Update, type View,
} from "./api";

export type Action = { review: Decision; verbal?: Edit } | { withdraw: string } | { group: string[] } |
  { attach: true; file?: File } | { confirm: boolean };
type Job = "analysing" | "presenting" | "checking" | "study";

export function useCase(caseId: string, { language, perspective }: DemoProps) {
  const [state, setState] = useState<LiveCase>();
  const [pending, setPending] = useState<Job>();
  const [started, setStarted] = useState<Date>();
  const [error, setError] = useState<RequestError>();
  const [stale, markStale] = useState(false);
  const [stopped, stop] = useState(false);
  const [inspecting, inspect] = useState(false);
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
        if (job === "analysing") {
          markStale(false);
          stop(false);
        }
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
      const individualOnly = new Set(state?.individualOnly);
      const changed = new Set<string>();
      if (previous) {
        snapshot.findings.forEach((row, i) => {
          if (previous.fixtureVersion !== snapshot.fixtureVersion ||
              previous.checklistVersion !== snapshot.checklistVersion ||
              JSON.stringify(previous.findings[i]) !== JSON.stringify(row)) {
            changed.add(row.findingId);
            individualOnly.add(row.findingId);
          }
        });
      }
      const reviews = state?.reviews.filter(({ decision }) => !changed.has(decision.findingId)) ?? [];
      const attachment = selectedStudy.current ?? state?.attachment;
      return { snapshot, individualOnly, examinerReviewed: false, reviews: attachment === state?.attachment ? reviews :
        reviews.filter((r) => r.decision.findingId !== "B:publication"), attachment, confirmed: false };
    });
  }

  const view = state?.view?.language === language && state.view.perspective === perspective
    ? state.view : undefined;
  const canRecap = perspective === "insurer" && state?.confirmed && state.examinerReviewed && !stale && !pending;
  const finished = canRecap && !inspecting;
  useEffect(() => {
    if (!state || finished || view || pending || stale || error?.code === "forbidden" || failedView === contextKey) return;
    void run("presenting", async (signal) => {
      const context = { language, perspective };
      const translated = await request<View>(`${path}/present`, signal, payload(state, context));
      checkView(translated, state, context);
      return { ...state, view: translated };
    });
  }, [state, view, language, perspective, path, pending, failedView, contextKey, stale, finished]);

  function explain(findingId: string, reason: string) {
    if (pending || stale || perspective !== "hospital") return;
    setState(previous => previous && ({
      ...previous,
      reviews: previous.reviews.map(review =>
        review.decision.findingId === findingId && review.decision.action === "dismiss"
          ? { ...review, reason } : review),
    }));
  }

  function change(action: Action) {
    if (!state || !view || pending || stale || perspective !== "hospital") return;
    void run("attach" in action ? "study" : "checking", async (signal) => {
      const next = { ...state, confirmed: "confirm" in action && action.confirm, examinerReviewed: false };
      if ("group" in action) {
        const eligible = eligibleRows(state, view);
        if (!eligible.length || action.group.length !== eligible.length ||
            eligible.some((item, i) => item.findingId !== action.group[i])) throw new RequestError("failed");
        const time = new Date();
        next.reviews = [...state.reviews, ...eligible.map(({ findingId }) => ({
          decision: { findingId, action: "accept" as const }, time,
        }))];
      } else if ("withdraw" in action) {
        next.individualOnly = new Set([...state.individualOnly, action.withdraw]);
        next.reviews = state.reviews.filter(r => r.decision.findingId !== action.withdraw);
      } else if ("review" in action) {
        const decision = action.review;
        next.reviews = [
          ...state.reviews.filter((r) => r.decision.findingId !== decision.findingId),
          { decision, time: new Date(), verbal: action.verbal },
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
        const update = updates[i];
        if (update?.findingId !== row.findingId) throw new RequestError("failed");
        if ("group" in action) {
          const expected = action.group.includes(row.findingId) ? "accepted" : row.reviewState;
          if (update.reviewState !== expected || update.status !== row.status ||
              update.humanValue !== row.humanValue || update.selectedSource !== row.selectedSource) {
            throw new RequestError("failed");
          }
        }
        return { ...row, ...update };
      });
      return { ...next, view: { ...view, findings } };
    });
  }
  function markReviewed(checked: boolean) {
    if (state?.confirmed && !pending && !stale && view?.sheet?.preview === false) {
      setState({ ...state, examinerReviewed: checked });
      inspect(false);
    }
  }

  return { state, view: stale ? undefined : view, pending, started, finished, canRecap, inspect,
    error: view && failedView && error?.code === "failed" && !stale ? undefined : error,
    change, explain, markReviewed, analyse, stale, stopped, stop, retry: () => {
      if (failedView) setError(undefined);
      setFailedView(undefined);
    } };
}
