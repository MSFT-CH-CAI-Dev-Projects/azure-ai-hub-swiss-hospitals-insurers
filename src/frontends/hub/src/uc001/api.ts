import type { DemoProps } from "../catalog";
import type { Copy } from "./copy";

export type DocumentKey = keyof Copy["files"];
export type Page = { document: DocumentKey; page: number };
export type Case = {
  caseId: string;
  documents: { key: DocumentKey; pageCount: number; language: string }[];
  availableAttachments: { key: DocumentKey }[];
};
export type Edit = { drug: string; mg: number; interval: number } | { diagnosis: string };
export type Decision = {
  findingId: string; action: "accept" | "correct" | "dismiss" | "pending";
  weeks?: number; source?: DocumentKey; edit?: Edit;
};
export type Review = { decision: Decision; time: Date; reason?: string; verbal?: Edit };
export type Study = { title: string; year: number; page: number; quote: string };
export type Attachment = { study: Study | null; file?: File };
export type Update = {
  findingId: string;
  status: "present" | "missing" | "unclear" | "conflict";
  reasonCode: string;
  reviewState: "accepted" | "corrected" | "dismissed" | "open" | "pending";
  amendment?: (Page & { quote: string }) | null;
  humanValue: number | null;
  selectedSource: DocumentKey | null;
};
export type Finding = Update & {
  item: string;
  formValue: string | null;
  otherValue: string | null;
  evidence: (Page & { field: string; quote: string; value: string | number | boolean })[];
  checkedPages: Page[];
};
export type View = DemoProps & {
  caseId: string;
  findings: Finding[];
  sheet: null | { preview: boolean; openPoints: string[]; sections: { findingId: string; item: string }[] };
};
export type LiveCase = {
  snapshot: {
    caseId: string; deletionWarning: boolean; fixtureVersion: number; checklistVersion: number;
    findings: Pick<Finding, "findingId" | "status" | "evidence">[];
  };
  reviews: Review[];
  individualOnly: Set<string>;
  examinerReviewed: boolean;
  attachment?: Attachment;
  confirmed: boolean;
  view?: View;
};

export function eligibleRows(state: LiveCase, view: View) {
  return view.findings.filter((row, i) => {
    const original = state.snapshot.findings[i];
    return original?.findingId === row.findingId && original.status === "present" &&
      !state.individualOnly.has(row.findingId) &&
      row.status === "present" && row.reviewState === "open" && row.humanValue === null &&
      !state.reviews.some(r => r.decision.findingId === row.findingId) &&
      row.evidence.length > 0 && JSON.stringify(original.evidence) === JSON.stringify(row.evidence);
  });
}

export const casesUrl = "/api/uc-001/cases";
export const pdfUrl = (id: string, key: DocumentKey) =>
  `${casesUrl}/${encodeURIComponent(id)}/documents/${encodeURIComponent(key)}`;

export class RequestError extends Error {
  constructor(public code: "stale" | "invalidPdf" | "failed" | "forbidden" | "sourceMismatch", public warning = false) {
    super(code);
  }
}

export async function request<T>(url: string, signal: AbortSignal, body?: object): Promise<T> {
  const file = body instanceof File;
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(220_000)]),
    redirect: "manual", cache: "no-store",
    ...(body && {
      method: "POST", headers: { "Content-Type": file ? "application/pdf" : "application/json" },
      body: file ? body : JSON.stringify(body),
    }),
  });
  signal.throwIfAborted();
  if (response.type === "opaqueredirect" || response.status === 401) {
    window.location.replace("/.auth/login/aad?post_login_redirect_uri=/");
    throw new RequestError("forbidden");
  }
  if (response.status === 403) throw new RequestError("forbidden");
  const data = await response.json();
  signal.throwIfAborted();
  if (!response.ok) {
    if (response.status === 422 && data.detail === "SOURCE_MISMATCH") throw new RequestError("sourceMismatch");
    if (response.status === 409 && data.detail === "STALE_SNAPSHOT") throw new RequestError("stale");
    if (url.endsWith("/study") && [413, 422].includes(response.status)) throw new RequestError("invalidPdf");
    throw new RequestError("failed", data.deletionWarning === true);
  }
  return data;
}

export function payload(state: LiveCase, context: DemoProps) {
  const { snapshot, reviews, attachment, confirmed } = state;
  const study = attachment?.study;
  return {
    ...context, snapshot, confirmed, reviews: reviews.map((entry) => entry.decision),
    ...(attachment && { study: study ? { title: study.title, year: study.year } : null }),
  };
}

export function checkView(view: View, state: LiveCase, context: DemoProps) {
  if (view.caseId !== state.snapshot.caseId || view.language !== context.language ||
      view.perspective !== context.perspective || view.findings.length !== 11 ||
      new Set(view.findings.map((row) => row.findingId)).size !== 11 ||
      view.findings.some((row, index) => row.findingId !== `${view.caseId}:${row.item}` ||
        row.findingId !== state.snapshot.findings[index]?.findingId ||
        !Array.isArray(row.evidence) || !Array.isArray(row.checkedPages))) {
    throw new RequestError("failed");
  }
  const { sheet, findings } = view;
  const unresolved = findings.filter((r) => r.status !== "present" || r.reviewState === "dismissed");
  if (context.perspective === "insurer" && (!sheet || sheet.preview !== !state.confirmed ||
      sheet.sections.length !== findings.length ||
      findings.some((row, index) => row.findingId !== sheet.sections[index]?.findingId ||
        row.item !== sheet.sections[index]?.item) ||
      sheet.openPoints.length !== unresolved.length ||
      unresolved.some((row, index) => row.findingId !== sheet.openPoints[index]))) {
    throw new RequestError("failed");
  }
}
