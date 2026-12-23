import { Activity, useEffect, useState } from "react";
import type { DemoProps } from "../catalog";
import { swissDate, swissTime } from "../format";
import { messages, type Language } from "../messages";
import { casesUrl, pdfUrl, request, RequestError, type Case, type Finding, type Review } from "./api";
import { copy, type Copy } from "./copy";
import { Evidence } from "./Evidence";
import { useCase } from "./useCase";
import "./workspace.css";

type Change = ReturnType<typeof useCase>["change"];

function reason(row: Finding, t: Copy) {
  if (row.reasonCode === "course_unreadable") return t.unreadable;
  if (row.reasonCode === "citation_mismatch") return t.mismatch;
  if (row.status === "unclear") return t.uncertain;
  if (row.status === "missing") return row.item === "publication" ? t.absent : t.notFound;
}

export function Values({ row, language, review }: { row: Finding; language: Language; review?: Review }) {
  const t = copy[language];
  const explanation = reason(row, t);
  return (
    <div className="finding-values">
      {row.formValue && <p><span>{t.original}</span>{row.formValue}</p>}
      {row.otherValue && <p><span>{t.attached}</span>{row.otherValue}</p>}
      {explanation && <p>{explanation}</p>}
      {row.humanValue !== null && (
        <p><span>{t.added}</span>{row.selectedSource
          ? `ECOG ${row.humanValue} · ${t.files[row.selectedSource]}` : `${row.humanValue} ${t.weeks}`}</p>
      )}
      {review && <p className="review-log">{t[row.reviewState]} · {t.physician} · {swissDate(review.time)} · {swissTime(review.time)}</p>}
    </div>
  );
}

function Actions({ row, language, change }: { row: Finding; language: Language; change: Change }) {
  const t = copy[language];
  const labels = messages[language];
  const { findingId } = row;
  const conflict = row.item === "clinical_condition" && (row.status === "conflict" || !!row.selectedSource) &&
    ["request_form.pdf", "course_sheet.pdf"].every((key) =>
      row.evidence.some((fact) => fact.field === "ecog" && fact.document === key));
  return (
    <>
      {row.item === "first_assessment" && (
        <form onSubmit={(event) => {
          event.preventDefault();
          const weeks = Number(new FormData(event.currentTarget).get("weeks"));
          change({ review: { findingId, action: "correct", weeks } });
        }}>
          <label>{t.weeks} <input type="number" name="weeks" min={1} max={520} required defaultValue={row.humanValue ?? ""} /></label>
          <button type="submit">{labels.edit}</button>
        </form>
      )}
      {findingId === "B:publication" && (
        <div className="study-controls">
          <p>{t.syntheticOnly}</p>
          <button type="button" onClick={() => change({ attach: true })}>{t.attach}</button>
          <a href={pdfUrl("B", "study.pdf")} download="study.pdf">{t.download}</a>
          <label>{t.upload}<input type="file" accept="application/pdf,.pdf" onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) change({ attach: true, file });
            event.target.value = "";
          }} /></label>
        </div>
      )}
      <div className="review-actions">
        {conflict ? <>
          <button type="button" onClick={() => change({ review: { findingId, action: "accept", source: "request_form.pdf" } })}>{t.keep}</button>
          <button type="button" onClick={() => change({ review: { findingId, action: "correct", source: "course_sheet.pdf" } })}>{t.useReport}</button>
        </> : <button type="button" onClick={() => change({ review: { findingId, action: "accept" } })}>
          {row.humanValue !== null ? t.keep : labels.accept}
        </button>}
        <button type="button" onClick={() => change({ review: { findingId, action: "dismiss" } })}>{labels.reject}</button>
      </div>
    </>
  );
}

function Hospital({ group, language, live }: {
  group: Case; language: Language; live: ReturnType<typeof useCase>;
}) {
  const { state, view, change, pending } = live;
  const [selection, select] = useState<number>();
  const [checked, check] = useState(false);
  const t = copy[language];
  const shared = messages[language];
  if (!view || !state) return null;
  const rows = view.findings;
  const index = selection ?? Math.max(0, rows.findIndex((item) => item.status !== "present"));
  const row = rows[index]!;
  const next = rows.findIndex((item) => item.reviewState === "open");
  const complete = rows.every((item) => item.status === "present" &&
    (item.reviewState === "accepted" || item.reviewState === "corrected"));
  return (
    <>
      <div className="case-columns">
        <nav aria-label={t.checklist} className="case-index">
          <h2>{t.checklist}</h2>
          <p>{state.reviews.length} / {rows.length} {t.reviewed}</p>
          {rows.map((item, i) => (
            <button type="button" key={item.findingId} aria-current={index === i ? "step" : undefined}
              onClick={() => select(i)}>
              <span>{i + 1}. {t.items[i]}</span>
              <span data-status={item.status}>{t[item.status]}{item.reviewState !== "open" && ` · ${t[item.reviewState]}`}</span>
            </button>
          ))}
        </nav>
        <section className="case-detail" aria-label={t.items[index]}>
          <div className="review">
            <p>{shared.draft} · {shared.review}: {t.physician}</p>
            <h2>{t.items[index]} · {t[row.status]}</h2>
            <Values row={row} language={language} review={state.reviews.find((r) => r.decision.findingId === row.findingId)} />
          </div>
          <Evidence row={row} group={group} language={language} attachment={state.attachment} />
          <fieldset disabled={!!pending}>
            <Actions key={`${row.findingId}:${row.humanValue}:${row.reviewState}`} row={row} language={language} change={(action) => {
              check(false);
              select(index);
              change(action);
            }} />
          </fieldset>
          {next >= 0 && index !== next && (
            <button className="case-link" type="button" onClick={() => select(next)}>{t.next} →</button>
          )}
          {complete && (state.confirmed ? <p role="status">{t.done}</p> : (
            <div className="case-confirm">
              <label><input type="checkbox" checked={checked} onChange={(event) => check(event.target.checked)} /> {t.confirm}</label>
              <button className="action" type="button" disabled={!checked || !!pending} onClick={() => change({ confirm: true })}>{t.ready}</button>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}

function CasePane({ group, language, perspective }: DemoProps & { group: Case }) {
  const live = useCase(group.caseId, { language, perspective });
  const { state, view, error, pending } = live;
  const t = copy[language];
  const shared = messages[language];
  if (error?.code === "forbidden") return <p role="alert">{shared.forbidden}</p>;
  if (perspective !== "hospital") return <p role="status">{shared.unavailable}</p>;
  return (
    <>
      {pending && <p role="status">{t[pending]}</p>}
      {(error?.warning || state?.snapshot.deletionWarning) && <p role="alert">{t.warning}</p>}
      {error && <p role="alert">{t[error.code]}</p>}
      {!view && <>
        <Evidence group={group} language={language} />
        {!pending && <button type="button" className="action" onClick={state && !live.stale ? live.retry : live.analyse}>
          {live.stale ? t.rerun : error ? shared.retry : t.analyse}
        </button>}
      </>}
      {view && <Hospital group={group} language={language} live={live} />}
    </>
  );
}

export function Workspace({ language, perspective }: DemoProps) {
  const [groups, setGroups] = useState<Case[]>();
  const [active, select] = useState(0);
  const [attempt, retry] = useState(0);
  const [error, fail] = useState<"failed" | "forbidden">();
  const t = copy[language];
  const shared = messages[language];
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    request<{ cases: Case[] }>(casesUrl, signal).then(({ cases }) => {
      if (cases.map((group) => group.caseId).join("") !== "ABCD") throw new RequestError("failed");
      if (!signal.aborted) setGroups(cases);
    }).catch((e) => {
      if (!signal.aborted) fail(e instanceof RequestError && e.code === "forbidden" ? "forbidden" : "failed");
    });
    return () => controller.abort();
  }, [attempt]);
  if (error === "forbidden") return <p role="alert">{shared.forbidden}</p>;
  if (error) return <div role="alert" className="notice">{t.failed}
    <button className="action" type="button" onClick={() => { fail(undefined); retry(attempt + 1); }}>{shared.retry}</button>
  </div>;
  if (!groups) return <p role="status">{shared.loading}</p>;
  return (
    <div className="cost-approval">
      <div role="group" aria-label={shared.run.case} className="case-rail">
        {groups.map((group, i) => (
          <button key={group.caseId} type="button" aria-pressed={i === active} onClick={() => select(i)}>
            <span>{shared.run.case} {group.caseId}</span>{t.cases[i]}
          </button>
        ))}
      </div>
      {groups.map((group, i) => (
        <Activity key={group.caseId} mode={i === active ? "visible" : "hidden"}>
          <CasePane group={group} language={language} perspective={perspective} />
        </Activity>
      ))}
    </div>
  );
}
