import type { DemoProps, Perspective, Registration } from "../catalog";
import type { CompletedStep } from "../completed";
import { swissDate } from "../format";
import { languages, type Language } from "../messages";
import { Origin } from "../Origin";
import type { Case, Finding, Study, View } from "./api";
import { copy } from "./copy";
import { Evidence } from "./Evidence";
import { exampleCopy } from "./exampleCopy";
import { guide, services } from "./guide";
import { stages } from "./stages";
import { outcomes } from "./outcomes";
import { TechnicalRecap } from "./Recap";
import { Values, Workspace } from "./Workspace";

const steps = ["letter", "layout", "facts", "checks", "before", "study", "review", "after"] as const;
type StepId = typeof steps[number];
const stageFor = {
  letter: "prepare", layout: "check", facts: "check", checks: "check", before: "check",
  study: "clarify", review: "ready", after: "draft",
} as const;
type Draft = { rows: Finding[]; sheet: View["sheet"] };
type Pair = { before: Draft; after: Draft };
type Run = {
  generatedOn: string; schemaVersion: number; pipelineVersion: number; modelVersion: string;
  layout: { content: string }; study: Study; snapshot: { caseId: string; findings: Finding[] };
  variants: Record<Language, Record<Perspective, Pair>>;
};
const group: Case = {
  caseId: "B", documents: [{ key: "physician_letter.pdf", language: "fr", pageCount: 1 }],
  availableAttachments: [{ key: "study.pdf" }],
};

function view(run: Run, language: Language, role: Perspective) {
  const { before, after } = run.variants[language][role];
  for (const draft of [before, after]) {
    if (draft.rows.length !== 11 || (role === "insurer") !== !!draft.sheet ||
      draft.rows.some((row, i) => row.findingId !== run.snapshot.findings[i]?.findingId)) {
      throw new Error("Incomplete Case B example");
    }
  }
  const t = copy[language];
  const e = exampleCopy[language];
  const hospital = role === "hospital";
  const reviewer = hospital ? t.physician : t.examiner;
  const summary = hospital ? t.checklist : t.sheet;
  const data = { run, before, after };
  function step(id: StepId, kind: CompletedStep["kind"], text: string, links: StepId[]): CompletedStep {
    return { title: e[id], stage: stages[language][stageFor[id]], kind, text, data, reviewer,
      sources: links.map((key) => ({ step: key, label: e[key] })) };
  }
  return {
    letter: step("letter", "input", e.input, []),
    layout: step("layout", "ai", e.layoutText, ["letter"]),
    facts: step("facts", "ai", e.factsText, ["layout", "letter"]),
    checks: step("checks", "rule", e.checksText, ["facts"]),
    before: step("before", "ai", `${summary} · ${e.original}. ${e.checksText}`, ["checks", "letter"]),
    study: step("study", "input", e.studyText, ["letter"]),
    review: step("review", "person", hospital ? e.reviewText : `${e.reference}. ${e.reviewText}`, ["before", "study"]),
    after: step("after", "ai", `${summary} · ${t.none}. ${e.script}`, ["before", "review", "study"]),
  };
}

function project(value: unknown) {
  const run = value as Run;
  if (![1, 2].includes(run.schemaVersion) || run.pipelineVersion !== 1 ||
      run.snapshot.caseId !== "B" || run.snapshot.findings.length !== 11) {
    throw new Error("Incompatible Case B example");
  }
  const variants = Object.fromEntries((Object.keys(languages) as Language[]).map((language) => [
    language, { hospital: view(run, language, "hospital"), insurer: view(run, language, "insurer") },
  ]));
  return { schemaVersion: 1, caseId: run.snapshot.caseId, variants };
}

function Detail({ id, step, language, perspective }: DemoProps & { id: string; step: CompletedStep }) {
  const { run, before, after } = step.data as { run: Run } & Pair;
  const t = copy[language];
  const e = exampleCopy[language];
  const attachment = { study: run.study };
  if (id === "letter") return <Evidence group={group} language={language} />;
  if (id === "layout") return <>
    <Origin language={language} kind="read" />
    <p className="ocr-text" lang="fr">{run.layout.content}</p>
  </>;
  if (id === "study") return <>
    <Origin language={language} kind="rule" />
    <blockquote lang="fr">{run.study.quote}</blockquote>
    <Evidence group={group} language={language} attachment={attachment} />
  </>;
  const corrected = id === "review" || id === "after";
  const draft = corrected ? after : before;
  const factsOnly = id === "facts";
  const isDraft = id === "before" || id === "after";
  return (
    <div className="completed-case">
      <p>{e.version} {swissDate(new Date(run.generatedOn))} · {run.modelVersion}</p>
      {isDraft && <p>{corrected ? outcomes[language].ready : outcomes[language].context}</p>}
      {isDraft && perspective === "insurer" && draft.sheet && (
        <p>{draft.sheet.preview ? t.preview : t.confirmed} · {t.points}: {draft.sheet.openPoints.length}</p>
      )}
      {id === "after" && <section className="recorded-recap">
        <h3>{outcomes[language].recorded}</h3>
        <p>{outcomes[language].recordedEnd}</p>
        <TechnicalRecap language={language} study />
      </section>}
      {draft.rows.map((entry, i) => {
        const original = run.snapshot.findings[i]!;
        const row: Finding = { ...original, ...entry, item: entry.findingId.split(":")[1]!, selectedSource: null };
        if (id === "review" && i !== 7 && i !== 8) return null;
        if (factsOnly && !row.evidence.length) return null;
        const changed = corrected && before.rows[i]!.status !== row.status;
        if (changed && row.item === "publication" && row.status === "present") row.reasonCode = "citation_matched";
        return (
          <details key={entry.findingId} open={changed || row.status === "missing"}>
            <summary>{t.items[i]}{!factsOnly && ` · ${t[row.status]}`}{corrected && ` · ${t[row.reviewState]}`}</summary>
            {changed && <p>{e.original}: {t[before.rows[i]!.status]} → {e.after}: {t[row.status]}</p>}
            {id === "checks" ? <Origin language={language} kind="rule" /> :
              factsOnly ? <div className="value-line"><p>{entry.formValue}</p><Origin language={language} kind="ai" /></div>
                : <Values row={row} language={language} recorded />}
            <Evidence row={row} group={group} language={language} attachment={corrected ? attachment : undefined} />
          </details>
        );
      })}
      <p>{t.limitation}</p>
    </div>
  );
}

export const costApproval: Registration = {
  id: "uc-001", copy, unreviewedDocuments: true, view: Workspace, caseSelection: true,
  services, guide,
  completed: {
    scenarios: { B: { de: copy.de.cases[1]!, fr: copy.fr.cases[1]!, it: copy.it.cases[1]!, en: copy.en.cases[1]! } },
    steps, resultStep: "before", project, Detail,
  },
};
