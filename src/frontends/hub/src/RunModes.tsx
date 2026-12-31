import { useEffect, useRef, useState } from "react";
import type { Demo, DemoProps } from "./catalog";
import { readExample, readRuns, type Run } from "./completed";
import { Icon } from "./components";
import { swissDate, swissTime } from "./format";
import { Architecture, Introduction } from "./Guide";
import { messages } from "./messages";

export type Mode = "choose" | "live" | "list" | Run;
type Props = DemoProps & { demo: Demo; choose: (mode: Mode) => void; onDenied: () => void };

function RunLabel({ run, demo, language }: Props & { run: Run }) {
  return (
    <span className="run-name">
      <strong>{messages[language].run.case} {run.caseId} · {demo.completed.scenarios[run.caseId]![language]}</strong>
      <span>{swissDate(new Date(run.generatedOn))}{run.generatedAt && ` · ${swissTime(new Date(run.generatedAt))}`}</span>
      <span>{run.runId}</span>
    </span>
  );
}

function Explorer({ run, ...props }: Props & { run?: Run }) {
  const { demo, language, choose, onDenied } = props;
  const [attempt, setAttempt] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const [result, setResult] = useState<Run[] | ReturnType<typeof readExample> | "error">();
  const t = messages[language];

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      const suffix = run ? `/${encodeURIComponent(run.runId)}` : "";
      const response = await fetch(`/api/${demo.id}/completed${suffix}`, {
        signal, cache: "no-store", redirect: "manual",
      });
      if (signal.aborted) return;
      if (response.type === "opaqueredirect" || response.status === 401) {
        onDenied();
        window.location.replace("/.auth/login/aad?post_login_redirect_uri=/");
        return;
      }
      if (response.status === 403) return onDenied();
      if (!response.ok) throw new Error("Example unavailable");
      const data = await response.json();
      const parsed = run ? readExample(data, demo, run) : readRuns(data, demo);
      if (!signal.aborted) {
        setUnavailable(data.unavailable === true);
        setResult(() => parsed);
      }
    }
    load().catch(() => { if (!signal.aborted) setResult("error"); });
    return () => controller.abort();
  }, [demo, run, attempt, onDenied]);

  if (!result) return <p role="status">{t.run.loading}</p>;
  if (result === "error") return (
    <div role="alert" className="notice">
      <p>{t.run.error}</p>
      <button className="action" type="button" onClick={() => {
        setResult(undefined);
        setAttempt(attempt + 1);
      }}>{t.retry}</button>
    </div>
  );

  if (Array.isArray(result)) return (
    <div className="run-list">
      {unavailable && <p role="alert">{t.run.partial}</p>}
      {result.map(item => <button key={item.runId} type="button" onClick={() => choose(item)}>
        <RunLabel {...props} run={item} /><Icon name="arrow" />
      </button>)}
    </div>
  );
  return <CompletedRun {...props} run={run!} example={result} />;
}

function CompletedRun({ run, example, ...props }: Props & { run: Run; example: ReturnType<typeof readExample> }) {
  const { demo, language, perspective } = props;
  const { steps, resultStep, Detail } = demo.completed;
  const [id, select] = useState(resultStep);
  const heading = useRef<HTMLHeadingElement>(null);
  const t = messages[language];
  const view = example(language, perspective);
  const step = view.get(id)!;
  function jump(target: string) {
    select(target);
    heading.current?.focus();
  }
  return (
    <div className="walkthrough">
      <nav aria-label={t.run.steps}>
        <RunLabel {...props} run={run} />
        {steps.map((key, index) => {
          const { stage, title } = view.get(key)!;
          return <div key={key}>
            {stage && stage !== view.get(steps[index - 1]!)?.stage && <strong>{stage}</strong>}
            <button type="button" aria-current={id === key ? "step" : undefined} onClick={() => jump(key)}>
              <span>{String(index + 1).padStart(2, "0")}</span>{title}
            </button>
          </div>;
        })}
      </nav>
      <section className={step.kind === "ai" ? "review" : undefined} aria-labelledby="step-title">
        <p className="step-kind">{step.kind === "ai" ? `${t.draft} · ${t.review}: ${step.reviewer}` : t.run[step.kind]}</p>
        <h2 id="step-title" ref={heading} tabIndex={-1} aria-live="polite">{step.title}</h2>
        <p>{step.text}</p>
        {Detail && <Detail key={id} id={id} step={step} language={language} perspective={perspective} />}
        {step.sources.length > 0 && (
          <div className="sources">
            {t.sources}:
            {step.sources.map((source) => (
              <button key={`${source.step}:${source.label}`} type="button"
                onClick={() => jump(source.step)}>{source.label}</button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function RunModes({ mode, started, reset, chooseCase, ...props }: Props & {
  mode: Mode; started: boolean; reset: () => void; chooseCase: () => void;
}) {
  const { language, choose } = props;
  const t = messages[language];
  const replay = mode === "list" || typeof mode === "object";
  return (
    <>
      {mode === "choose" && <Introduction {...props} />}
      <div className="mode-actions" role="group" aria-label={t.run.mode}>
        {mode === "choose" ? <>
          <button type="button" onClick={() => choose("live")}>
            <Icon name="arrow" />{started ? t.run.resume : t.run.live}
          </button>
          {started && props.demo.caseSelection && <button type="button" onClick={chooseCase}>{t.run.chooseCase}</button>}
          <button type="button" onClick={() => choose("list")}>
            <Icon name="stack" />{t.run.explore}
          </button>
        </> : <button type="button" onClick={() => window.history.back()}>
          {typeof mode === "object" ? t.run.list : t.run.back}
        </button>}
        {mode === "live" && <>
          <span className="run-label">{t.run.current}</span>
          <button type="button" className="reset" onClick={reset}><Icon name="refresh" />{t.run.reset}</button>
        </>}
        <Architecture {...props} replay={replay} />
      </div>
      {mode === "list" && <Explorer {...props} />}
      {typeof mode === "object" && <Explorer key={mode.runId} {...props} run={mode} />}
    </>
  );
}
