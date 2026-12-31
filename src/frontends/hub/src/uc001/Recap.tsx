import { useEffect, useRef } from "react";
import { Origin } from "../Origin";
import { messages, type Language } from "../messages";
import type { Finding } from "./api";
import { copy } from "./copy";
import { guide } from "./guide";
import { outcomes } from "./outcomes";

export function changedValue(row: Finding, language: Language) {
  const t = copy[language];
  if (row.amendment) return row.amendment.quote;
  if (row.selectedSource) return `ECOG ${row.humanValue} · ${t.files[row.selectedSource]}`;
  if (row.humanValue !== null) return `${row.humanValue} ${t.weeks}`;
  if (row.reasonCode === "citation_matched") return outcomes[language].study;
}

export function TechnicalRecap({ language, study }: { language: Language; study: boolean }) {
  const text = outcomes[language];
  const nodes = guide[language].architecture;
  return (
    <section className="technical-recap">
      <h3>{text.technical}</h3>
      <ol>
        {[text.read, text.model, text.rules].map((step, i) => (
          <li key={nodes[i]!.label}>
            <img src={nodes[i]!.icon} alt="" />
            <div><strong>{nodes[i]!.label}</strong><p>{step}</p></div>
          </li>
        ))}
      </ol>
      {study && <p>{text.attachment}</p>}
    </section>
  );
}

export function Recap({ language, caseId, rows, see, start }: {
  language: Language; caseId: string; rows: Finding[]; see: () => void; start: () => void;
}) {
  const t = copy[language];
  const text = outcomes[language];
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);
  return (
    <section className="recap">
      <p className="completion-label"><span aria-hidden="true">✓</span>{text.complete} · {messages[language].run.case} {caseId}</p>
      <h2 ref={title} tabIndex={-1}>{text.endTitle} <span>{text.endLine}</span></h2>
      <div className="recap-columns">
        <section>
          <h3>{text.business}</h3>
          <p>{text.story}</p>
          <p>{t.checklist} · {rows.length} / {rows.length} {text.resolved}</p>
          {rows.map((row, i) => {
            const value = changedValue(row, language);
            return value && <div key={row.findingId} className="recap-value">
              <p><strong>{t.items[i]}</strong> · {value}</p>
              <Origin language={language} kind={row.reasonCode === "citation_matched" ? "rule" : "human"} />
            </div>;
          })}
        </section>
        <TechnicalRecap language={language} study={caseId === "B" && rows.some(row => row.reasonCode === "citation_matched")} />
      </div>
      <div className="outcome-actions">
        <p>{text.noSend}</p>
        <button type="button" className="case-link" onClick={see}>{text.see}</button>
        <button type="button" className="action" onClick={start}>{text.newCase} →</button>
      </div>
    </section>
  );
}
