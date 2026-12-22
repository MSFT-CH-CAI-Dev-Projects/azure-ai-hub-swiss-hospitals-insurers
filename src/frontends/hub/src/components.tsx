import type { ReactNode } from "react";
import type { Demo, DemoProps } from "./catalog";
import { swissDate, swissTime } from "./format";
import { languages, messages, type Language } from "./messages";

const symbols = {
  hospital: "M3 21h18M5 21V4h14v17M10 21v-5h4v5M12 7v5M9.5 9.5h5",
  insurer: "M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5L12 2ZM8.5 11.5l2.5 2.5 4.5-5",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5M12 7.5v.2",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  refresh: "M20 10a8 8 0 1 0-.4 5M20 4v6h-6",
  stack: "m2 8 10-5 10 5-10 5L2 8Zm0 4 10 5 10-5M2 16l10 5 10-5",
};

export function Icon({ name }: { name: keyof typeof symbols }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={symbols[name]} />
    </svg>
  );
}

export function LanguageSwitch({ language, onChange }: {
  language: Language; onChange: (language: Language) => void;
}) {
  return (
    <div className="segments languages" role="group" aria-label={messages[language].language}>
      {(Object.keys(languages) as Language[]).map((code) => (
        <button key={code} type="button" lang={code} aria-label={`${code.toUpperCase()} · ${languages[code]}`}
          aria-pressed={language === code} onClick={() => onChange(code)}>
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function PerspectiveControl({ language, perspective, options, onChange }: DemoProps & {
  options: Demo["perspectives"]; onChange: (next: DemoProps["perspective"]) => void;
}) {
  const t = messages[language];
  const label = (role: DemoProps["perspective"]) => (
    <>
      <Icon name={role} />
      <span className="long">{t[role]}</span>
      <span className="short">{t.short[role]}</span>
    </>
  );
  if (options.length === 1) {
    return <span className="indicator">{label(perspective)}</span>;
  }
  return (
    <div className="segments perspectives" role="group" aria-label={t.perspective}>
      {options.map((role) => (
        <button key={role} type="button" aria-pressed={perspective === role}
          onClick={() => onChange(role)}>{label(role)}</button>
      ))}
    </div>
  );
}

export type ReviewAction = "accept" | "edit" | "reject";
type Source = { label: string; open: () => void };
type ReviewProps = {
  language: Language;
  reviewer: string;
  created: Date;
  sources: readonly [Source, ...Source[]];
  onReview: (action: ReviewAction) => void;
  children: ReactNode;
};

export function ReviewPanel({ language, reviewer, created, sources, children, onReview }: ReviewProps) {
  const t = messages[language];
  return (
    <section className="review" aria-label={t.draft}>
      <div className="review-meta">
        <h2>{t.draft}</h2>
        <time dateTime={created.toISOString()}>{swissDate(created)} · {swissTime(created)}</time>
      </div>
      <p>{t.review}: {reviewer}</p>
      {children}
      <div className="sources">
        {t.sources}:
        {sources.map(({ label, open }) => (
          <button type="button" key={label} onClick={open}>{label}</button>
        ))}
      </div>
      <div className="review-actions">
        {(["accept", "edit", "reject"] as const).map((action) => (
          <button type="button" key={action} onClick={() => onReview(action)}>{t[action]}</button>
        ))}
      </div>
    </section>
  );
}
