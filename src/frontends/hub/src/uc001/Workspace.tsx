import { Activity, useEffect, useRef, useState, type ReactNode } from "react";
import type { DemoProps } from "../catalog";
import { Stage } from "../Guide";
import { swissDate, swissTime } from "../format";
import { messages, type Language } from "../messages";
import { casesUrl, eligibleRows, pdfUrl, request, RequestError, type Case, type Finding, type Review } from "./api";
import { copy, type Copy } from "./copy";
import { Evidence } from "./Evidence";
import { stages } from "./stages";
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
  const weeks = row.evidence.find((fact) => fact.field === "weeks");
  const formValue = weeks && row.formValue === String(weeks.value) ? `${row.formValue} ${t.weeks}` : row.formValue;
  return (
    <div className="finding-values">
      {formValue && <p><span>{t.original}</span>{formValue}</p>}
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

function Actions({ row, language, change, originalStatus }: {
  row: Finding; language: Language; change: Change; originalStatus: Finding["status"];
}) {
  const t = copy[language];
  const labels = messages[language];
  const { findingId } = row;
  const conflict = row.item === "clinical_condition" && (row.status === "conflict" || !!row.selectedSource) &&
    ["request_form.pdf", "course_sheet.pdf"].every((key) =>
      row.evidence.some((fact) => fact.field === "ecog" && fact.document === key));
  return (
    <>
      {row.item === "first_assessment" && (row.status === "present" || row.status === "missing") && (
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
        </> : row.status === "present" && row.evidence.length > 0 &&
          (row.humanValue === null || originalStatus === "present") &&
          <button type="button" onClick={() => change({ review: { findingId, action: "accept" } })}>
          {row.humanValue !== null ? t.keep : labels.accept}
        </button>}
        {row.reviewState !== "dismissed" &&
          <button type="button" onClick={() => change({ review: { findingId, action: "dismiss" } })}>{labels.reject}</button>}
      </div>
    </>
  );
}

function GroupReview({ rows, checklist, group, language, change }: {
  rows: Finding[]; checklist: Finding[]; group: Case; language: Language; change: Change;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, show] = useState(false);
  useEffect(() => {
    const element = dialog.current!;
    return () => element.close();
  }, []);
  const t = copy[language];
  const shared = messages[language];
  return (
    <div className="group-review">
      <button className="case-link" type="button" onClick={() => {
        show(true);
        dialog.current?.showModal();
      }}>
        {t.previewGroup} ({rows.length})
      </button>
      <dialog className="group-dialog" ref={dialog} aria-label={t.previewGroup} onClose={() => show(false)}>
        <div className="panel-heading">
          <div>
            <h2>{t.previewGroup} ({rows.length})</h2>
            <button type="button" onClick={() => dialog.current?.close()}>{t.close}</button>
          </div>
          <p>{shared.hospital} · {shared.synthetic} · {shared.draft} · {shared.review}: {t.physician}</p>
        </div>
        <p>{t.groupHint}</p>
        {open && rows.map(row => (
          <details key={row.findingId}>
            <summary>{t.items[checklist.indexOf(row)]} · {row.formValue || row.otherValue || t.present}</summary>
            <Evidence row={row} language={language} group={group} />
          </details>
        ))}
        <button type="button" className="action" onClick={() => {
          dialog.current?.close();
          change({ group: rows.map(row => row.findingId) });
        }}>{t.acceptGroup} ({rows.length})</button>
      </dialog>
    </div>
  );
}

function Hospital({ group, language, live, selection, select }: {
  group: Case; language: Language; live: ReturnType<typeof useCase>;
  selection?: number; select: (index: number) => void;
}) {
  const { state, view, change, pending } = live;
  const [checked, check] = useState(false);
  const t = copy[language];
  const shared = messages[language];
  if (!view || !state) return null;
  const rows = view.findings;
  const eligible = eligibleRows(state, view);
  const index = selection ?? Math.max(0, rows.findIndex((item) => item.status !== "present"));
  const row = rows[index]!;
  const review = state.reviews.find(r => r.decision.findingId === row.findingId);
  const next = rows.findIndex((item) => item.reviewState === "open");
  const complete = rows.every((item) => item.status === "present" &&
    (item.reviewState === "accepted" || item.reviewState === "corrected"));
  return (
    <>
      {!!eligible.length && !pending &&
        <GroupReview rows={eligible} checklist={rows} group={group} language={language} change={change} />}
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
            <Values row={row} language={language} review={review} />
          </div>
          <Evidence row={row} group={group} language={language} attachment={state.attachment} />
          <fieldset disabled={!!pending}>
            <Actions key={`${row.findingId}:${row.humanValue}:${row.reviewState}`} row={row} language={language}
              originalStatus={state.snapshot.findings[index]!.status} change={(action) => {
              check(false);
              select(index);
              change(action);
            }} />
            {review?.decision.action === "dismiss" && <div className="disagreement">
              <p>{t.stillOpen}</p>
              <label>{t.disagreement}
                <textarea autoComplete="off" spellCheck={false} rows={3} value={review.reason ?? ""}
                  onChange={e => live.explain(row.findingId, e.target.value)} />
              </label>
              <p>{t.private}</p>
            </div>}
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

function Insurer({ group, language, live, notes, edit }: {
  group: Case; language: Language; live: ReturnType<typeof useCase>;
  notes: string; edit: (text: string) => void;
}) {
  const { state, view } = live;
  const t = copy[language];
  const shared = messages[language];
  const [selected, select] = useState<string>();
  if (!state || !view?.sheet) return null;
  const { sheet, findings } = view;
  const showing = selected ?? sheet.openPoints[0] ?? findings[0]!.findingId;
  const open = findings.filter((item) => sheet.openPoints.includes(item.findingId));
  return (
    <div className="case-columns insurer">
      <aside>
        <p>{sheet.preview ? t.preview : t.confirmed}</p>
        <h2>{t.points} · {open.length}</h2>
        {!open.length && <p>{t.none}</p>}
        {open.map((item) => (
          <button type="button" key={item.findingId} className="case-link" onClick={() => {
            select(item.findingId);
            document.getElementById(item.findingId)?.focus();
          }}>{t.items[findings.indexOf(item)]}</button>
        ))}
        <label>{t.notes}
          <textarea value={notes} rows={5} autoComplete="off" spellCheck={false}
            onChange={(e) => edit(e.target.value)} />
        </label>
        <p>{t.private}</p>
        <label><input type="checkbox" /> {t.read}</label>
        <p>{t.limitation}</p>
      </aside>
      <section className="case-detail">
        <div className="review">
          <p>{shared.draft} · {shared.review}: {t.examiner}</p>
          <h2>{t.sheet} · {shared.run.case} {group.caseId}</h2>
        </div>
        <div className="sheet-rows">
          {findings.map((row, i) => {
            const expanded = row.findingId === showing;
            return (
              <section key={row.findingId}>
                <button type="button" id={row.findingId} aria-expanded={expanded}
                  onClick={() => select(expanded ? "" : row.findingId)}>
                  <span>{t.items[i]}</span>
                  <span>{t[row.status]} {expanded ? "−" : "+"}</span>
                </button>
                <Values row={row} language={language} review={state.reviews.find((r) => r.decision.findingId === row.findingId)} />
                {expanded && <Evidence row={row} group={group} language={language} attachment={state.attachment} />}
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function CasePane({ group, language, perspective, denied, picker, index }: DemoProps & {
  group: Case; denied: () => void; picker: ReactNode; index: number;
}) {
  const live = useCase(group.caseId, { language, perspective });
  const { state, view, error, pending } = live;
  const [notes, edit] = useState("");
  const [selection, select] = useState<number>();
  const t = copy[language];
  const shared = messages[language];
  useEffect(() => {
    if (error?.code === "forbidden") denied();
  }, [error, denied]);
  if (error?.code === "forbidden") return null;
  const guide = stages[language];
  const preparing = !state && !pending;
  const waiting = pending === "analysing" || pending === "presenting";
  const checking = pending === "checking" || pending === "study";
  return (
    <>
      {preparing ? picker : <div className="case-heading">
        <span>{shared.run.case} {group.caseId} · {t.cases[index]}
          {live.started && ` · ${swissDate(live.started)} · ${swissTime(live.started)}`}</span>
        {!pending && picker && <details className="case-switch"><summary>{guide.change}</summary>{picker}</details>}
      </div>}
      {preparing && <Stage title={guide.prepare} action={guide.cues[index]!} />}
      {waiting && <div role="status" className="case-wait">
        <Stage title={guide.check} action={pending === "analysing" ? guide.analyse : guide.present} />
        <p>{t[pending]}</p>
      </div>}
      {checking && <p role="status">{pending === "study" ? guide.study : t.checking}</p>}
      {checking && !view && <>
        <Stage title={guide.clarify} action={t.limitation} />
        <Evidence group={group} language={language} attachment={state?.attachment} />
      </>}
      {(error?.warning || state?.snapshot.deletionWarning) && <p role="alert">{t.warning}</p>}
      {error && <p role="alert">{t[error.code]}</p>}
      {!view && !pending && <>
        <Evidence group={group} language={language} attachment={state?.attachment} />
        {preparing && <p className="processing-hint">{guide.analyse}</p>}
        <button type="button" className="action" onClick={state && !live.stale ? live.retry : live.analyse}>
          {live.stale ? t.rerun : error ? shared.retry : t.analyse}
        </button>
      </>}
      {view && !waiting && <>
        {perspective === "hospital" ? <>
          {state?.confirmed ? <Stage title={guide.ready} action={guide.examiner} />
            : <Stage title={guide.clarify} action={guide.physician} />}
          <Hospital {...{ group, language, live, selection, select }} />
        </> : <>
          <Stage title={view.sheet?.preview ? guide.check : guide.draft} action={guide.examiner} />
          <Insurer {...{ group, language, live, notes, edit }} />
        </>}
      </>}
    </>
  );
}

export function Workspace({ language, perspective, onDenied }: DemoProps & { onDenied: () => void }) {
  const [groups, setGroups] = useState<Case[]>();
  const [active, select] = useState(0);
  const [attempt, retry] = useState(0);
  const [error, fail] = useState<"failed" | "forbidden">();
  const t = copy[language];
  const shared = messages[language];
  useEffect(() => {
    if (groups) return;
    const controller = new AbortController();
    const { signal } = controller;
    request<{ cases: Case[] }>(casesUrl, signal).then(({ cases }) => {
      if (cases.map((group) => group.caseId).join("") !== "ABCD") throw new RequestError("failed");
      if (!signal.aborted) setGroups(cases);
    }).catch((e) => {
      if (!signal.aborted) {
        if (e instanceof RequestError && e.code === "forbidden") onDenied();
        else fail("failed");
      }
    });
    return () => controller.abort();
  }, [attempt, groups, onDenied]);
  if (error) return <div role="alert" className="notice">{t.failed}
    <button className="action" type="button" onClick={() => { fail(undefined); retry(attempt + 1); }}>{shared.retry}</button>
  </div>;
  if (!groups) return <p role="status">{shared.loading}</p>;
  const picker = (
    <div role="group" aria-label={shared.run.case} className="case-rail">
      {groups.map((group, i) => (
        <button key={group.caseId} type="button" aria-pressed={i === active} onClick={() => select(i)}>
          <span>{shared.run.case} {group.caseId}</span>{t.cases[i]}
        </button>
      ))}
    </div>
  );
  return (
    <div className="cost-approval">
      {groups.map((group, i) => (
        <Activity key={group.caseId} mode={i === active ? "visible" : "hidden"}>
          <CasePane group={group} index={i} language={language} perspective={perspective}
            picker={i === active ? picker : null} denied={onDenied} />
        </Activity>
      ))}
    </div>
  );
}
