// Separate from CI: the presenter signs in directly in a fresh browser.
import console from "node:console";
import process from "node:process";
import { chromium, expect } from "@playwright/test";
import { messages } from "../src/messages.ts";
import { copy } from "../src/uc001/copy.ts";
import { corrections } from "../src/uc001/correctionCopy.ts";
import { exampleCopy } from "../src/uc001/exampleCopy.ts";
import { outcomes } from "../src/uc001/outcomes.ts";
import { stages } from "../src/uc001/stages.ts";

const local = process.argv.includes("--loopback");
const live = process.argv.includes("--live");
const port = Number(process.env.HUB_LOCAL_PORT ?? 8000);
if (local && (!Number.isInteger(port) || port < 1 || port > 65535)) {
  console.error("Invalid loopback port.");
  process.exit(2);
}
const origin = local ? `http://127.0.0.1:${port}` : process.env.HUB_PRESENTATION_ORIGIN;
if (!local && !/^https:\/\/ca-hub-[a-z0-9]{13}\.[a-z0-9-]+\.[a-z0-9]+\.azurecontainerapps\.io$/.test(origin ?? "")) {
  console.error("Set HUB_PRESENTATION_ORIGIN to the deployed HTTPS origin, without a trailing slash.");
  process.exit(2);
}

const browser = await chromium.launch({ headless: local });
const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: false });
const page = await context.newPage();
let phase = "sign-in";
let analyses = 0;
let processing = 0;
const button = (name) => page.getByRole("button", { name, exact: true });
const wait = (locator) => locator.waitFor({ timeout: 330_000 });
async function checkTiming(surface, code) {
  const nineWeeks = new RegExp(`(?<![\\d.,])9\\s+${copy[code].weeks}$`);
  await expect(surface.locator(".finding-values p, .outcome-summary summary, .recap-value p")
    .filter({ hasText: nineWeeks })).toBeVisible();
}
page.on("request", (request) => {
  if (request.url().startsWith(`${origin}/api/uc-001/`) && request.method() === "POST") {
    processing++;
    if (request.url().endsWith("/analyse")) analyses++;
  }
});

async function language(code) {
  await page.getByRole("button", { name: new RegExp(`^${code.toUpperCase()} ·`) }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", code);
  await expect(page.locator("header").getByText(messages[code].synthetic)).toBeVisible();
}

async function perspective(code, role) {
  await page.getByRole("group", { name: messages[code].perspective })
    .getByRole("button").nth(role === "hospital" ? 0 : 1).click();
  await expect(page.locator("header")).toHaveAttribute("data-perspective", role);
}

async function walkthrough() {
  phase = "completed example";
  const pattern = `${origin}/api/uc-001/**`;
  await page.route(pattern, (route) => route.request().method() === "GET" ? route.continue() : route.abort());
  await expect(page.getByRole("list", { name: messages.de.guide.flow })).toBeVisible();
  await button(messages.de.guide.architecture).click();
  await expect(page.getByRole("dialog")).toContainText("Document Intelligence");
  await expect(page.locator(".components .exchange")).toHaveCount(4);
  await page.keyboard.press("Escape");
  await button(messages.de.run.explore).click();
  await expect(page.getByRole("navigation")).toHaveCount(0);
  const selectedRun = page.getByRole("button", { name: /UC-001-B-2026-12-23$/ });
  await selectedRun.click();
  const nav = page.getByRole("navigation");
  const heading = page.getByRole("heading", { level: 2 });
  await wait(heading);
  await expect(heading).toHaveText(exampleCopy.de.before);
  await expect(nav.getByRole("button")).toHaveCount(8);
  for (const code of ["de", "fr", "it", "en"]) {
    await language(code);
    for (const role of ["hospital", "insurer"]) {
      await perspective(code, role);
      await expect(page.locator("header").getByText(messages[code].run.label)).toBeVisible();
      await expect(nav).toContainText(stages[code].clarify);
      await expect(page.locator(".completed-case details[open]")).toHaveCount(2);
      await nav.getByRole("button").last().click();
      await expect(heading).toHaveText(exampleCopy[code].after);
      await expect(page.locator(".recorded-recap")).toContainText(outcomes[code].recordedEnd);
      await expect(page.locator(".completed-case .origin.script")).toBeVisible();
      await expect(button(outcomes[code].finishReview)).toHaveCount(0);
      await checkTiming(page.locator(".completed-case"), code);
      await button(exampleCopy[code].before).click();
    }
  }
  for (const [index, key] of [[6, "review"], [5, "study"], [3, "checks"], [2, "facts"], [1, "layout"], [0, "letter"]]) {
    await nav.getByRole("button").nth(index).click();
    await expect(heading).toHaveText(exampleCopy.en[key]);
    if (key === "review") await checkTiming(page.locator(".completed-case"), "en");
    if (key === "study") await expect(page.locator("blockquote")).toContainText("Exempline B");
    if (key === "checks") await expect(page.locator(".completed-case details[open]")).toHaveCount(2);
    if (key === "facts") await expect(page.locator(".completed-case")).toContainText("Exempline B");
    if (key === "layout") await expect(page.locator(".ocr-text")).toContainText("Exempline B");
  }
  const [pdf] = await Promise.all([
    page.waitForResponse((response) =>
      response.url() === `${origin}/api/uc-001/cases/B/documents/physician_letter.pdf`),
    button("Physician letter · Page 1").click(),
  ]);
  expect(pdf.ok()).toBe(true);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  await page.keyboard.press("Escape");
  await language("de");
  await perspective("de", "hospital");
  await button(messages.de.run.list).click();
  await expect(selectedRun).toBeVisible();
  await button(messages.de.run.back).click();
  await expect(button(messages.de.run.live)).toBeVisible();
  await expect(page.getByRole("navigation")).toHaveCount(0);
  expect(processing).toBe(0);
  if (live) await page.unroute(pattern);
  console.log("Completed example: both perspectives, four languages, source PDF, zero processing calls.");
}

async function checkCorrection(surface, id, code) {
  const t = copy[code];
  if (id === "B") await checkTiming(surface, code);
  if (id === "C") await expect(surface).toContainText(`ECOG 2 · ${t.files["course_sheet.pdf"]}`);
}

async function liveCases() {
  const t = copy.de;
  const shared = messages.de;
  const outcome = outcomes.de;
  await button(shared.run.live).click();
  for (const id of ["B", "C", "D", "A"]) {
    phase = `live ${id}`;
    if (id !== "B") await button(shared.run.chooseCase).click();
    await page.locator(".case-rail:visible").getByRole("button", { name: new RegExp(`Fall ${id}`) }).click();
    await expect(page.locator(".stage:visible")).toContainText(stages.de.cues["ABCD".indexOf(id)]);
    if (id === "B") {
      const before = processing;
      const practice = page.locator(".practice:visible");
      await practice.locator("summary").click();
      await practice.getByRole("spinbutton").fill("120");
      await practice.getByRole("button", { name: corrections.de.save }).click();
      await expect(practice.getByRole("status")).toHaveText(corrections.de.match);
      expect(processing).toBe(before);
    }
    const [analysis] = await Promise.all([
      page.waitForResponse(`${origin}/api/uc-001/cases/${id}/analyse`, { timeout: 225_000 }),
      button(t.analyse).click(),
    ]);
    const result = await analysis.json();
    if (result.deletionWarning || result.snapshot?.deletionWarning) {
      phase = `live ${id}: early deletion warning`;
      throw new Error("Deletion warning");
    }
    expect(analysis.ok()).toBe(true);
    expect(result.snapshot.caseId).toBe(id);
    await wait(page.locator(".case-detail:visible"));
    const items = page.getByRole("navigation").getByRole("button");
    await expect(items).toHaveCount(11);
    await expect(page.locator(".case-rail:visible")).toHaveCount(0);
    if (id === "B") {
      await expect(items.nth(7)).toContainText(t.missing);
      await expect(items.nth(8)).toContainText(t.missing);
      await button(outcome.preview).click();
      await wait(page.getByRole("heading", { name: `${t.points} · 2` }));
      await expect(page.getByRole("textbox")).toHaveCount(0);
      await expect(button(outcome.finishReview)).toHaveCount(0);
      await button(outcome.back).click();
      await wait(items.nth(8));
      await items.first().click();
      const editor = page.locator(".correction:visible");
      await editor.locator("summary").click();
      await editor.getByLabel(corrections.de.drug).fill("Exempline B");
      await editor.getByLabel(corrections.de.amount).fill("120");
      await editor.getByLabel(corrections.de.interval).fill("3");
      await editor.getByRole("button", { name: corrections.de.save }).click();
      await expect(items.first()).toContainText(t.corrected, { timeout: 15_000 });
      await expect(page.locator(".finding-values:visible strong")).toHaveText("Exempline B, 120 mg toutes les 3 semaines");
      await items.nth(8).click();
      await button(t.attach).click();
      await expect(items.nth(8)).toContainText(t.present, { timeout: 15_000 });
      const study = await context.request.get(`${origin}/api/uc-001/cases/B/documents/study.pdf`, { maxRedirects: 0 });
      expect(study.ok()).toBe(true);
      await page.locator("input[type=file]:visible").setInputFiles({
        name: "study.pdf", mimeType: "application/pdf", buffer: await study.body(),
      });
      await wait(button(t.uploaded));
      await button(shared.accept).click();
      await expect(items.nth(8)).toContainText(t.accepted);
      await items.nth(7).click();
      await page.getByRole("spinbutton").fill("9");
      await button(shared.edit).click();
      await expect(items.nth(7)).toContainText(t.corrected);
    } else if (id === "C") {
      await expect(items.nth(5)).toContainText(t.conflict);
      await expect(page.locator("blockquote:visible")).toHaveCount(2);
      const [review] = await Promise.all([
        page.waitForResponse(`${origin}/api/uc-001/cases/C/review`),
        button(t.useReport).click(),
      ]);
      expect(review.ok()).toBe(true);
      const condition = (await review.json()).updates.find((entry) => entry.findingId === "C:clinical_condition");
      expect(condition).toMatchObject({ selectedSource: "course_sheet.pdf", humanValue: 2 });
      await expect(items.nth(5)).toContainText(t.corrected);
      await expect(page.locator(".finding-values:visible")).toContainText(`ECOG 2 · ${t.files["course_sheet.pdf"]}`);
    } else if (id === "D") {
      await expect(items.nth(4)).toContainText(t.missing);
      await expect(items.filter({ hasText: t.present })).toHaveCount(10);
      await expect(page.getByText(t.notFound)).toBeVisible();
      await button(outcome.finish).click();
      await expect(page.locator(".outcome:visible")).toContainText(outcome.history);
      await expect(button(t.ready)).toHaveCount(0);
      await perspective("de", "insurer");
    }
    if (id !== "D") {
      const count = { A: 11, B: 8, C: 10 }[id];
      await button(`${t.previewGroup} (${count})`).click();
      await expect(page.getByRole("dialog").locator("summary")).toHaveCount(count);
      const [groupReview] = await Promise.all([
        page.waitForResponse(`${origin}/api/uc-001/cases/${id}/review`, { timeout: 225_000 }),
        button(`${t.acceptGroup} (${count})`).click(),
      ]);
      expect(groupReview.ok()).toBe(true);
      await expect(button(t.ready)).toBeDisabled();
      await page.getByRole("checkbox", { name: t.confirm }).check();
      await button(t.ready).click();
      await wait(page.getByRole("heading", { name: t.done }));
      await button(outcome.next).click();
    }
    const sheet = page.locator(".insurer:visible");
    await wait(sheet);
    await expect(sheet.locator(".review-log")).toHaveCount(0);
    if (id === "D") {
      await expect(page.getByRole("heading", { name: `${t.points} · 1` })).toBeVisible();
      await expect(button(t.items[4])).toBeVisible();
      await expect(button(outcome.finishReview)).toHaveCount(0);
    } else {
      await expect(sheet).toContainText(t.confirmed);
      await expect(sheet).toContainText(t.none);
      await checkCorrection(sheet, id, "de");
      await expect(page.getByRole("textbox")).toHaveValue("");
      const before = processing;
      await button(outcome.finishReview).click();
      const recap = page.locator(".recap:visible");
      await expect(recap).toContainText(outcome.complete);
      await expect(recap).toContainText(outcome.noSend);
      await expect(recap.locator(".technical-recap img")).toHaveCount(3);
      await checkCorrection(recap, id, "de");
      if (id === "B") await expect(recap).toContainText("Exempline B, 120 mg toutes les 3 semaines");
      expect(processing).toBe(before);
      await button(outcome.see).click();
      await expect(sheet).toContainText(outcome.reviewed);
    }
    await language("fr");
    await wait(sheet);
    await expect(sheet).toContainText(id === "D" ? copy.fr.preview : outcomes.fr.reviewed);
    await checkCorrection(sheet, id, "fr");
    await perspective("fr", "hospital");
    const summary = page.locator(".outcome:visible");
    await wait(summary);
    await expect(summary).toContainText(id === "D" ? outcomes.fr.history : outcomes.fr.ready);
    await checkCorrection(summary, id, "fr");
    await language("de");
    await wait(summary);
    await expect(summary).toContainText(id === "D" ? outcome.history : outcome.ready);
    await checkCorrection(summary, id, "de");
    console.log(phase, "verified both roles and language switch");
  }
  expect(analyses).toBe(4);
  await button(shared.run.reset).click();
  await expect(button(shared.run.live)).toBeVisible();
  await expect(page.getByRole("navigation")).toHaveCount(0);
}

try {
  if (!local) console.log("Sign in as the assigned presenter in Chromium. Do not share credentials or session data.");
  await page.goto(`${origin}/`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.waitForURL(`${origin}/`, { timeout: 240_000 });
  await page.getByRole("button", { name: new RegExp(copy.de.title) }).click({ timeout: 240_000 });
  await walkthrough();
  if (live) await liveCases();
  console.log("Walkthrough passed.");
} catch {
  console.error(`Walkthrough stopped at ${phase}. Check the visible step and access; do not share browser traces.`);
  process.exitCode = 1;
} finally {
  await context.close();
  await browser.close();
}
