import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";
import { messages } from "../../src/messages";
import type { Case, Decision, Finding, Page as Source } from "../../src/uc001/api";
import { copy } from "../../src/uc001/copy";

export const root = "../../../data/synthetic/uc-001";
const manifest = JSON.parse(readFileSync(`${root}/manifest.json`, "utf8"));
type Answer = {
  status: Finding["status"]; evidence: (Source & { quote: string; ecog?: number })[];
  reasonCode?: string; values: Record<string, unknown>;
};

export async function openWorkspace(page: Page, options: {
  changeDiagnosisOnRerun?: boolean; unreadable?: boolean; missedDose?: boolean;
} = {}) {
  const calls: string[] = [];
  await page.route("**/api/demos", (route) => route.fulfill({
    json: [{ id: "uc-001", perspectives: ["hospital", "insurer"] }],
  }));
  await page.route("**/api/uc-001/cases**", async (route) => {
    const request = route.request();
    const [, id, action, key] = new URL(request.url()).pathname.split("/cases")[1]!.split("/");
    if (!id) return route.fulfill({ json: manifest });
    calls.push(`${id}/${action}`);
    if (action === "documents") return route.fulfill({
      path: `${root}/${id}/${id === "B" && key === "study.pdf" ? "available/" : ""}${key}`,
      contentType: "application/pdf",
    });
    const data = JSON.parse(readFileSync(`${root}/expected/${id}.json`, "utf8"));
    if (options.missedDose && id === "B") {
      data.findings.drug_and_dose.status = "unclear";
      data.findings.drug_and_dose.evidence = [];
    }
    if (options.unreadable && id === "D") {
      data.findings.therapy_history.status = "unclear";
      data.findings.therapy_history.reasonCode = "course_unreadable";
    }
    if (options.changeDiagnosisOnRerun && calls.filter(p => p === "A/analyse").length > 1) {
      data.findings.diagnosis.evidence.pop();
    }
    if (action === "study") {
      const { evidence, ...study } = data.addedStudy;
      if (request.headers()["content-type"] === "application/pdf") {
        if (!request.postDataBuffer()?.equals(readFileSync(`${root}/B/available/study.pdf`))) {
          return route.fulfill({ status: 422, json: { detail: "STUDY_INVALID" } });
        }
      }
      return route.fulfill({ json: { study: { ...study, ...evidence }, readable: true } });
    }
    const body = request.postDataJSON();
    const group = (manifest.cases as Case[]).find(entry => entry.caseId === id)!;
    const checkedPages = group.documents.flatMap(doc => Array.from({ length: doc.pageCount },
      (_, i) => ({ document: doc.key, page: i + 1 })));
    const evidenceFor = (item: string, answer: Answer) => answer.evidence.map((fact) => ({
      ...fact, field: fact.ecog ? "ecog" : item, value: fact.ecog ?? fact.quote,
    }));
    if (action === "analyse") return route.fulfill({ json: { snapshot: {
      caseId: id, deletionWarning: false, fixtureVersion: 1, checklistVersion: 1,
      findings: Object.entries<Answer>(data.findings).map(([item, row]) => ({
        findingId: `${id}:${item}`, status: row.status, evidence: evidenceFor(item, row),
      })),
    } } });
    expect(body.snapshot.caseId).toBe(id);
    expect(body).not.toHaveProperty("notes");
    if (body.reviews.some((r: Decision) => r.edit && "mg" in r.edit && r.edit.mg !== 120)) {
      return route.fulfill({ status: 422, json: { detail: "SOURCE_MISMATCH" } });
    }
    if (body.study) expect(Object.keys(body.study).sort()).toEqual(["title", "year"]);
    const findings = Object.entries<Answer>(data.findings).map(([item, answer]) => {
      const findingId = `${id}:${item}`;
      const edit: Decision | undefined = body.reviews.find((d: Decision) => d.findingId === findingId);
      if (edit) expect(edit).not.toHaveProperty("time");
      const evidence = evidenceFor(item, answer);
      const humanValue = edit?.weeks ?? evidence.find((x) => x.document === edit?.source)?.ecog ?? null;
      const resolved = humanValue !== null || !!edit?.edit || (item === "publication" && body.study);
      return {
        findingId, item, evidence, humanValue, selectedSource: edit?.source ?? null,
        amendment: edit?.edit ? { document: group.documents[0]!.key, page: 1,
          quote: "diagnosis" in edit.edit ? edit.edit.diagnosis : `${edit.edit.drug}, ${edit.edit.mg} mg toutes les ${edit.edit.interval} semaines` } : null,
        status: edit?.action === "pending" ? "unclear" : resolved ? "present" : answer.status,
        reasonCode: item === "publication" && body.study ? "citation_matched" : answer.reasonCode ?? "verified",
        formValue: evidence[0]?.quote ?? null, otherValue: evidence[1]?.quote ?? null,
        checkedPages,
        reviewState: !edit ? "open" : edit.action === "pending" ? "pending" : edit.action === "correct" ? "corrected" :
          edit.action === "accept" ? "accepted" : "dismissed",
      };
    });
    if (action === "review") return route.fulfill({ json: { updates: findings } });
    const sheet = body.perspective === "hospital" ? null : {
      preview: !body.confirmed, openPoints: findings.filter((row) =>
        row.status !== "present" || row.reviewState === "dismissed").map((row) => row.findingId),
      sections: findings.map(({ findingId, item }) => ({ findingId, item })),
    };
    return route.fulfill({ json: { caseId: id, language: body.language, perspective: body.perspective, findings, sheet } });
  });
  await page.goto("/demos/uc-001");
  await page.getByRole("button", { name: messages.de.run.live }).click();
  await expect(page.getByRole("button", { name: copy.de.analyse })).toBeVisible();
  return calls;
}

export async function analyse(page: Page, id: string) {
  await page.getByRole("button", { name: new RegExp(`Fall ${id}`) }).click();
  await page.getByRole("button", { name: copy.de.analyse }).click();
  await expect(page.locator(".case-detail:visible")).toBeVisible();
}
