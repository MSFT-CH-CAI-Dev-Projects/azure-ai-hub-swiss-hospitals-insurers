import { useState } from "react";
import type { Language } from "../messages";
import type { Edit, Finding, Review } from "./api";
import { copy } from "./copy";
import { corrections } from "./correctionCopy";
import type { Action } from "./useCase";

function initialFields(row: Finding, verbal: boolean, review?: Review) {
  const previous = verbal ? review?.verbal : review?.decision.edit;
  if (previous) return previous;
  const primary = row.evidence.filter(f => f.document === "physician_letter.pdf" || f.document === "request_form.pdf");
  const field = (key: string) => String(primary.find(f => f.field === key)?.value ?? "");
  if (row.item === "diagnosis") return { diagnosis: field("diagnosis") };
  const dose = field("dose").match(/^(\d+) mg (?:alle|toutes les) (\d+)/);
  return { drug: field("drug"), mg: dose?.[1], interval: dose?.[2] };
}

export function Correction({ row, review, language, change }: {
  row: Finding; review?: Review; language: Language; change: (action: Action) => void;
}) {
  const t = corrections[language];
  const [verbal, setVerbal] = useState(!!review?.verbal);
  const initial = initialFields(row, verbal, review);
  return (
    <details className="correction">
      <summary>{t.edit}</summary>
      <form autoComplete="off" onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const edit: Edit = row.item === "diagnosis" ? { diagnosis: String(data.get("diagnosis")).trim() } : {
          drug: String(data.get("drug")).trim(), mg: Number(data.get("mg")), interval: Number(data.get("interval")),
        };
        change(verbal ? { review: { findingId: row.findingId, action: "pending" }, verbal: edit }
          : { review: { findingId: row.findingId, action: "correct", edit } });
      }}>
        <label>{t.basis}
          <select value={verbal ? "verbal" : "source"} onChange={e => setVerbal(e.target.value === "verbal")}>
            <option value="source">{t.source}</option>
            <option value="verbal">{t.verbal}</option>
          </select>
        </label>
        <p>{verbal ? `${t.pending} ${copy[language].private}` : t.hint}</p>
        <div className="edit-fields" key={verbal ? "private" : "documented"}>
          {"diagnosis" in initial ?
          <label>{t.diagnosis}<input name="diagnosis" required maxLength={300} pattern=".*\S.*" spellCheck={false}
            defaultValue={initial.diagnosis} /></label> : <>
            <label>{t.drug}<input name="drug" required maxLength={100} pattern=".*\S.*" spellCheck={false}
              defaultValue={initial.drug} /></label>
            <div className="dose">
              <label>{t.amount}<input name="mg" type="number" required min={1} max={99999} defaultValue={initial.mg} /></label>
              <label>{t.interval}<input name="interval" type="number" required min={1} max={520} defaultValue={initial.interval} /></label>
            </div>
          </>}
        </div>
        <button type="submit" className="action">{t.save}</button>
      </form>
    </details>
  );
}

export function Practice({ language }: { language: Language }) {
  const t = corrections[language];
  const [matches, setMatches] = useState<boolean>();
  return (
    <details className="correction practice">
      <summary>{t.practice}</summary>
      <p>{t.task}</p>
      <blockquote lang="fr">«Exempline B, <mark>120 mg</mark> toutes les 3 semaines.»</blockquote>
      <p>{t.simulation} · 12 mg</p>
      <form autoComplete="off" onSubmit={e => {
        e.preventDefault();
        setMatches(Number(new FormData(e.currentTarget).get("dose")) === 120);
      }}>
        <label>{t.amount}<input name="dose" type="number" min={1} max={99999} required onChange={() => setMatches(undefined)} /></label>
        <button type="submit" className="action">{t.save}</button>
        {matches !== undefined && <p role="status">{matches ? t.match : t.tryAgain}</p>}
      </form>
    </details>
  );
}
