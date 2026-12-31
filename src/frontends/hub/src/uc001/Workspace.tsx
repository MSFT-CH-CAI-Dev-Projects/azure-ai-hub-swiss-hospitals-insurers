import { Activity, useEffect, useRef, useState, type ReactNode } from "react";
import type { LiveProps } from "../catalog";
import { Flow, Stage } from "../Guide";
import { Origin } from "../Origin";
import { guide as guides } from "./guide";
import { swissDate, swissTime } from "../format";
import { messages, type Language } from "../messages";
import { casesUrl, eligibleRows, pdfUrl, request, RequestError, type Case, type Finding, type Review } from "./api";
import { copy, type Copy } from "./copy";
import { Correction, Practice } from "./Correction";
import { corrections } from "./correctionCopy";
import { Evidence } from "./Evidence";
import { stages } from "./stages";
import { outcomes } from "./outcomes";
import { changedValue, Recap } from "./Recap";
import { useCase } from "./useCase";
import "./workspace.css";

type Change = ReturnType<typeof useCase>["change"];

function reason(row: Finding, t: Copy) {
  if (row.reasonCode === "course_unreadable") return t.unreadable;
  if (row.reasonCode === "citation_mismatch") return t.mismatch;
  if (row.status === "unclear") return t.uncertain;
  if (row.status === "missing") return row.item === "publication" ? t.absent : t.notFound;
}

export function Values({ row, language, review, recorded = false }: {
  row: Finding; language: Language; review?: Review; recorded?: boolean;
}) {
  const t = copy[language];
  const edit = corrections[language];
  const explanation = row.reviewState === "pending" ? edit.pending : reason(row, t);
  const weeks = row.evidence.find((fact) => fact.field === "weeks");
  const formValue = weeks && row.formValue === String(weeks.value) ? `${row.formValue} ${t.weeks}` : row.formValue;
  const g = guides[language];
  const steps = recorded ? g.recorded : g.architecture.map(node => node.text);
  const trace = steps.join(" ");
  function extracted(value: string, label: string) {
    return <div className="value-line">
      <p><span>{label}</span>{value}</p>
      <Origin kind="ai" language={language} explanation={trace} />
    </div>;
  }
  return (
    <div className="finding-values">
      {row.amendment && <div className="value-line">
        <p><span>{edit.current}</span><strong lang={row.amendment.document === "physician_letter.pdf" ? "fr" : "de"}>{row.amendment.quote}</strong></p>
        <Origin kind="human" language={language} />
      </div>}
      {review?.verbal && <div className="value-line">
        <p><span>{edit.verbal}</span>{"diagnosis" in review.verbal ? review.verbal.diagnosis :
          `${review.verbal.drug} · ${review.verbal.mg} mg · ${edit.interval}: ${review.verbal.interval}`}</p>
        <Origin kind="human" language={language} />
      </div>}
      {formValue && extracted(formValue, row.amendment || row.reviewState === "pending" ? edit.original : t.original)}
      {!formValue && (row.amendment || row.reviewState === "pending") && <p>{edit.noValue}</p>}
      {row.otherValue && extracted(row.otherValue, t.attached)}
      {explanation && <div className="value-line"><p>{explanation}</p><Origin kind="rule" language={language} /></div>}
      {row.status === "conflict" && !explanation && <div className="value-line">
        <p>{t.conflict}</p><Origin kind="rule" language={language} explanation={steps[2]} />
      </div>}
      {row.reasonCode === "citation_matched" && <div className="value-line">
        <p>{outcomes[language].study}</p><Origin kind="rule" language={language} />
      </div>}
      {row.humanValue !== null && (
        <div className="value-line">
          <p>{row.selectedSource
            ? `ECOG ${row.humanValue} · ${t.files[row.selectedSource]}` : `${row.humanValue} ${t.weeks}`}</p>
          <Origin kind={recorded ? "script" : "human"} language={language} />
        </div>
      )}
      {review && <p className="review-log">{t[row.reviewState]} · {t.physician} · {swissDate(review.time)} · {swissTime(review.time)}</p>}
    </div>
  );
}

function Actions({ row, language, change, originalStatus, review }: {
  row: Finding; language: Language; change: Change; originalStatus: Finding["status"]; review?: Review;
}) {
  const t = copy[language];
  const labels = messages[language];
  const { findingId } = row;
  const conflict = row.item === "clinical_condition" && (row.status === "conflict" || !!row.selectedSource) &&
    ["request_form.pdf", "course_sheet.pdf"].every((key) =>
      row.evidence.some((fact) => fact.field === "ecog" && fact.document === key));
  return (
    <>
      {(row.item === "drug_and_dose" || row.item === "diagnosis") &&
        <Correction {...{ row, review, language, change }} />}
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
        {row.amendment || row.reviewState === "pending" ?
          <button type="button" onClick={() => change({ withdraw: findingId })}>{corrections[language].withdraw}</button>
        : conflict ? <>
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
            <summary>{t.items[checklist.indexOf(row)]} · {row.formValue || row.otherValue || t.present} <Origin kind="ai" language={language} /></summary>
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

function Outcome({ rows, group, language, live, resume, switchTo }: {
  rows: Finding[]; group: Case; language: Language; live: ReturnType<typeof useCase>;
  resume: (index: number) => void; switchTo: LiveProps["switchTo"];
}) {
  const t = copy[language];
  const text = outcomes[language];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const { confirmed, attachment } = live.state!;
  const open = rows.filter(unresolved);
  const changes = rows.filter(row => changedValue(row, language));
  const toReview = rows.filter(row => row.reviewState === "open" && !unresolved(row));
  const remaining = rows.filter(row => row.reviewState === "open").length;
  const resolved = rows.filter(row => !unresolved(row) && row.reviewState !== "open").length;
  return (
    <section className="outcome">
      <div className="stage">
        <h2 tabIndex={-1} ref={heading}>{confirmed ? t.done : t.points}</h2>
        <p>{confirmed ? text.ready : text.stopped}</p>
      </div>
      <div className="outcome-summary">
        <section>
          <h3>{t.checklist} · {rows.length - remaining} / {rows.length} {t.reviewed}</h3>
          {!confirmed && <p>{resolved} {text.resolved} · {t.points}: {open.length} · {text.remaining}: {remaining}</p>}
          {open.map(row => (
            <div key={row.findingId}>
              <button type="button" className="case-link" onClick={() => resume(rows.indexOf(row))}>
                {t.items[rows.indexOf(row)]} · {t[row.status]}{row.reviewState === "dismissed" && ` · ${t.dismissed}`}
              </button>
              <p>{group.caseId === "D" && row.item === "therapy_history" && row.status === "missing"
                ? text.history : row.reviewState === "pending" ? corrections[language].pending
                  : row.reviewState === "dismissed" ? t.stillOpen : reason(row, t)}</p>
            </div>
          ))}
          {toReview.length > 0 && <details>
            <summary>{text.awaiting} · {toReview.length}</summary>
            {toReview.map(row => <div key={row.findingId}>
              <button className="case-link" type="button" onClick={() => resume(rows.indexOf(row))}>
                {t.items[rows.indexOf(row)]}
              </button>
            </div>)}
          </details>}
          {changes.length > 0 && <h3>{text.changes}</h3>}
          {changes.map(row => (
            <details key={row.findingId}>
              <summary>{t.items[rows.indexOf(row)]} · {changedValue(row, language)}</summary>
              <Origin kind={row.reasonCode === "citation_matched" ? "rule" : "human"} language={language} />
              <Evidence {...{ row, group, language, attachment }} />
            </details>
          ))}
        </section>
        <section>
          <h3>{messages[language].guide.architecture}</h3>
          <p>{rows.some(row => row.reasonCode === "course_unreadable") ? t.unreadable : text.read} {text.checks}</p>
          {attachment && <p>{text.attachment}</p>}
          <p>{text.shared}</p>
          <p>{t.limitation}</p>
        </section>
      </div>
      <div className="outcome-actions">
        {confirmed ? <>
          <button type="button" className="action" disabled={!!live.pending} onClick={() => switchTo("insurer")}>{text.next}</button>
          <button type="button" className="case-link" disabled={!!live.pending}
            onClick={() => live.change({ confirm: false })}>{text.reopen}</button>
        </> : <button type="button" className="action" onClick={() => resume(rows.indexOf(open[0]!))}>{text.resume}</button>}
      </div>
    </section>
  );
}

function unresolved(row: Finding) {
  return row.status !== "present" || row.reviewState === "dismissed";
}

function Hospital({ group, language, live, selection, select, switchTo }: {
  group: Case; language: Language; live: ReturnType<typeof useCase>;
  selection?: number; select: (index: number) => void; switchTo: LiveProps["switchTo"];
}) {
  const { state, view, change, pending } = live;
  const [checked, check] = useState(false);
  const { stopped, stop } = live;
  const t = copy[language];
  const text = outcomes[language];
  const guide = stages[language];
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
  if (state.confirmed || stopped) {
    return <Outcome {...{ rows, group, language, live, switchTo }} resume={i => { stop(false); select(i); }} />;
  }
  return (
    <>
      <Stage title={guide.clarify} action={complete ? t.ready : guide.physician} />
      {!pending && <div className="outcome-actions">
        {!!eligible.length &&
          <GroupReview rows={eligible} checklist={rows} group={group} language={language} change={change} />}
        {group.caseId === "B" && <button type="button" className="case-link" onClick={() => switchTo("insurer")}>{text.preview}</button>}
        {rows.some(unresolved) &&
          <button type="button" className="case-link" onClick={() => stop(true)}>{text.finish}</button>}
      </div>}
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
            <Actions key={`${row.findingId}:${row.humanValue}:${row.reviewState}:${review?.time.getTime()}`}
              row={row} language={language} review={review}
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
          {complete && (
            <div className="case-confirm">
              <label><input type="checkbox" checked={checked} onChange={(event) => check(event.target.checked)} /> {t.confirm}</label>
              <button className="action" type="button" disabled={!checked || !!pending} onClick={() => {
                check(false);
                change({ confirm: true });
              }}>{t.ready}</button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function Insurer({ group, language, live, notes, edit, switchTo }: {
  group: Case; language: Language; live: ReturnType<typeof useCase>;
  notes: string; edit: (text: string) => void; switchTo: LiveProps["switchTo"];
}) {
  const { state, view } = live;
  const t = copy[language];
  const shared = messages[language];
  const [selected, select] = useState<string>();
  const text = outcomes[language];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (state?.examinerReviewed) heading.current?.focus();
  }, [state?.examinerReviewed]);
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
        {sheet.preview ? <>
          <p>{text.context}</p>
          <button type="button" className="case-link" onClick={() => switchTo("hospital")}>{text.back}</button>
        </> : <>
          <label>{t.notes}
            <textarea value={notes} rows={5} autoComplete="off" spellCheck={false}
              onChange={(e) => edit(e.target.value)} />
          </label>
          <p>{t.private}</p>
          {state.examinerReviewed ? <>
            <p role="status">{text.reviewed}</p>
            <button type="button" className="action" onClick={() => live.inspect(false)}>{text.returnEnd}</button>
            <button type="button" className="case-link" onClick={() => live.markReviewed(false)}>{text.undo}</button>
          </> : <button type="button" className="action finish-review"
            onClick={() => live.markReviewed(true)}>{text.finishReview}</button>}
        </>}
        <p>{t.limitation}</p>
        <p>{text.shared}</p>
      </aside>
      <section className="case-detail">
        <div className="review">
          <p>{shared.draft} · {shared.review}: {t.examiner}</p>
          <h2 ref={heading} tabIndex={-1}>{t.sheet} · {shared.run.case} {group.caseId}</h2>
        </div>
        <div className="sheet-rows">
          {findings.map((row, i) => {
            const expanded = row.findingId === showing;
            return (
              <section key={row.findingId}>
                <button type="button" id={row.findingId} aria-expanded={expanded}
                  onClick={() => select(expanded ? "" : row.findingId)}>
                  <span>{t.items[i]}</span>
                  <span>{row.status === "present" && row.reviewState === "dismissed"
                    ? text.unresolved : t[row.status]} {expanded ? "−" : "+"}</span>
                </button>
                <Values row={row} language={language} />
                {expanded && <Evidence row={row} group={group} language={language} attachment={state.attachment} />}
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function CasePane({ group, language, perspective, onDenied, picker, index, switchTo, chooseCase }: Omit<LiveProps, "selectionRequest"> & {
  group: Case; picker: ReactNode; index: number; chooseCase: () => void;
}) {
  const live = useCase(group.caseId, { language, perspective });
  const { state, view, error, pending } = live;
  const [notes, edit] = useState("");
  const [selection, select] = useState<number>();
  const t = copy[language];
  const shared = messages[language];
  useEffect(() => {
    if (error?.code === "forbidden") onDenied();
  }, [error, onDenied]);
  if (error?.code === "forbidden") return null;
  const guide = stages[language];
  const preparing = !state && !pending;
  const waiting = pending === "analysing" || pending === "presenting";
  const checking = pending === "checking" || pending === "study";
  if (live.finished && state?.view) return <>
    {state.snapshot.deletionWarning && <p role="alert">{t.warning}</p>}
    {error && <p role="alert">{outcomes[language].unchanged}</p>}
    <Recap language={language} caseId={group.caseId} rows={state.view.findings}
      see={() => { live.retry(); live.inspect(true); }} start={chooseCase} />
  </>;
  return (
    <>
      {preparing ? picker : <div className="case-heading">
        <span>{shared.run.case} {group.caseId} · {t.cases[index]}
          {live.started && ` · ${swissDate(live.started)} · ${swissTime(live.started)}`}</span>
      </div>}
      {preparing && <Stage title={guide.prepare} action={guide.cues[index]!} />}
      {waiting && <div role="status" className="case-wait">
        <Stage title={guide.check} action={t[pending]} />
        <Flow nodes={pending === "analysing" ? guides[language].architecture.slice(0, 3)
          : guides[language].architecture.slice(3)} label={shared.guide.services} />
      </div>}
      {checking && <p role="status">{pending === "study" ? guide.study : t.checking}</p>}
      {checking && !view && <>
        <Stage title={guide.clarify} action={t.limitation} />
        <Evidence group={group} language={language} attachment={state?.attachment} />
      </>}
      {(error?.warning || state?.snapshot.deletionWarning) && <p role="alert">{t.warning}</p>}
      {error && <p role="alert">{t[error.code]}</p>}
      {!view && !pending && <>
        {live.canRecap && <button type="button" className="case-link"
          onClick={() => { live.retry(); live.inspect(false); }}>{outcomes[language].returnEnd}</button>}
        <Evidence group={group} language={language} attachment={state?.attachment} />
        <button type="button" className="action" onClick={state && !live.stale ? live.retry : live.analyse}>
          {live.stale ? t.rerun : error ? shared.retry : t.analyse}
        </button>
        {preparing && group.caseId === "B" && perspective === "hospital" && <Practice language={language} />}
        {preparing && <Flow nodes={guides[language].architecture.slice(0, 3)} label={shared.guide.services} />}
      </>}
      {view && !waiting && <>
        {perspective === "hospital" ?
          <Hospital {...{ group, language, live, selection, select, switchTo }} />
        : <>
          <Stage title={view.sheet?.preview ? guide.check : guide.draft} action={guide.examiner} />
          <Insurer {...{ group, language, live, notes, edit, switchTo }} />
        </>}
        {!pending && perspective === "hospital" && (state?.confirmed || live.stopped) &&
          <button type="button" className="case-link" onClick={chooseCase}>{shared.run.chooseCase}</button>}
      </>}
    </>
  );
}

export function Workspace({ language, perspective, onDenied, switchTo, selectionRequest }: LiveProps) {
  const [groups, setGroups] = useState<Case[]>();
  const [choice, select] = useState({ index: 0, request: selectionRequest });
  const [versions, reset] = useState<Record<string, number>>({});
  const active = selectionRequest === choice.request ? choice.index : -1;
  const chooseCase = () => select({ index: -1, request: selectionRequest });
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (active === -1) heading.current?.focus();
  }, [active, groups]);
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
        <button key={group.caseId} type="button" aria-pressed={i === active} onClick={() => select({ index: i, request: selectionRequest })}>
          <span>{shared.run.case} {group.caseId}</span>{t.cases[i]}
        </button>
      ))}
    </div>
  );
  return (
    <div className="cost-approval">
      {active === -1 && <>
        <h2 ref={heading} tabIndex={-1}>{outcomes[language].pick}</h2>
        {picker}
        <div className="restart-options">
          {groups.map((group, i) => <button type="button" className="case-link" key={group.caseId} onClick={() => {
            if (!window.confirm(outcomes[language].confirmRestart)) return;
            reset({ ...versions, [group.caseId]: (versions[group.caseId] ?? 0) + 1 });
            switchTo("hospital");
            select({ index: i, request: selectionRequest });
          }}>{shared.run.case} {group.caseId} · {outcomes[language].restart}</button>)}
        </div>
      </>}
      {groups.map((group, i) => (
        <Activity key={`${group.caseId}:${versions[group.caseId] ?? 0}`} mode={i === active ? "visible" : "hidden"}>
          <CasePane group={group} index={i} language={language} perspective={perspective}
            picker={i === active ? picker : null} onDenied={onDenied} switchTo={switchTo} chooseCase={chooseCase} />
        </Activity>
      ))}
    </div>
  );
}
