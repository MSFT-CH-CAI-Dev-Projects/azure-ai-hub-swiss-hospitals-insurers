import { Activity, useEffect, useRef, useState } from "react";
import type { Demo, DemoProps } from "./catalog";
import { readExample } from "./completed";
import { Icon } from "./components";
import { Architecture, Introduction } from "./Guide";
import { messages } from "./messages";

export type Mode = "choose" | "live" | "completed" | "forbidden" | "expired";
type Props = DemoProps & { demo: Demo; choose: (mode: Mode) => void };

function CompletedRun({ demo, language, perspective, choose }: Props) {
  const { caseId, steps, resultStep, Detail } = demo.completed;
  const [id, select] = useState(resultStep);
  const [attempt, setAttempt] = useState(0);
  const [example, setExample] = useState<ReturnType<typeof readExample> | "error">();
  const t = messages[language];
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      const response = await fetch(`/api/${demo.id}/completed/${encodeURIComponent(caseId)}`, {
        signal, cache: "no-store", redirect: "manual",
      });
      if (signal.aborted) return;
      if (response.type === "opaqueredirect" || response.status === 401) {
        choose("expired");
        window.location.replace("/.auth/login/aad?post_login_redirect_uri=/");
        return;
      }
      if (response.status === 403) return choose("forbidden");
      if (!response.ok) throw new Error("Example unavailable");
      const parsed = readExample(await response.json(), demo);
      if (!signal.aborted) setExample(() => parsed);
    }
    load().catch(() => { if (!signal.aborted) setExample("error"); });
    return () => controller.abort();
  }, [demo, caseId, attempt, choose]);

  if (!example) return <p role="status">{t.run.loading}</p>;
  if (example === "error") return (
    <div role="alert" className="notice">
      <p>{t.run.error}</p>
      <button className="action" type="button" onClick={() => {
        setExample(undefined);
        setAttempt(attempt + 1);
      }}>{t.retry}</button>
    </div>
  );

  const view = example(language, perspective);
  const step = view.get(id)!;
  function jump(target: string) {
    select(target);
    heading.current?.focus();
  }
  return (
    <div className="walkthrough">
      <nav aria-label={t.run.steps}>
        <p>{t.run.case} {caseId}</p>
        {steps.map((key, index) => (
          <button key={key} type="button" aria-current={id === key ? "step" : undefined}
            onClick={() => jump(key)}>
            <span>{String(index + 1).padStart(2, "0")}</span>{view.get(key)!.title}
          </button>
        ))}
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

export function RunModes({ mode, ...props }: Props & { mode: Mode }) {
  const { demo, language, perspective, choose } = props;
  const [started, setStarted] = useState(false);
  const start = useRef<HTMLButtonElement>(null);
  const t = messages[language];
  if (mode === "expired") return null;
  if (mode === "forbidden") return <p role="alert">{t.forbidden}</p>;
  return (
    <>
      {mode === "choose" && <Introduction {...props} />}
      <div className="mode-actions" role="group" aria-label={t.run.mode}>
        <button type="button" ref={start} aria-pressed={mode === "live"}
          onClick={() => { setStarted(true); choose("live"); }}>
          <Icon name="arrow" />{t.run.live}
        </button>
        <button type="button" aria-pressed={mode === "completed"} onClick={() => choose("completed")}>
          <Icon name="stack" />{t.run.explore}
        </button>
        {mode !== "choose" && (
          <button type="button" className="reset" onClick={() => {
            setStarted(false);
            choose("choose");
            start.current?.focus();
          }}>
            <Icon name="refresh" />{t.run.reset}
          </button>
        )}
        <Architecture {...props} replay={mode === "completed"} />
        <button type="button" onClick={() => {
          choose("expired");
          window.location.replace("/.auth/logout");
        }}>{t.run.signOut}</button>
      </div>
      {started && (
        <Activity mode={mode === "live" ? "visible" : "hidden"}>
          <demo.view language={language} perspective={perspective} />
        </Activity>
      )}
      {mode === "completed" && <CompletedRun {...props} />}
    </>
  );
}
