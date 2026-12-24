// Separate from CI: the presenter signs in directly in a fresh browser.
import console from "node:console";
import process from "node:process";
import { chromium, expect } from "@playwright/test";
import { messages } from "../src/messages.ts";
import { copy } from "../src/uc001/copy.ts";
import { exampleCopy } from "../src/uc001/exampleCopy.ts";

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
page.on("request", (request) => {
  if (request.url().startsWith(`${origin}/api/uc-001/`) && request.method() === "POST") {
    processing++;
    if (request.url().endsWith("/analyse")) analyses++;
  }
});

async function language(code) {
  await page.getByRole("button", { name: new RegExp(`^${code.toUpperCase()} ·`) }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", code);
  await expect(page.getByText(messages[code].synthetic)).toBeVisible();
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
  await button(messages.de.run.explore).click();
  const nav = page.getByRole("navigation");
  const heading = page.getByRole("heading", { level: 2 });
  await wait(heading);
  await expect(heading).toHaveText(exampleCopy.de.before);
  await expect(nav.getByRole("button")).toHaveCount(8);
  for (const code of ["de", "fr", "it", "en"]) {
    await language(code);
    for (const role of ["hospital", "insurer"]) {
      await perspective(code, role);
      await expect(page.getByText(messages[code].run.label)).toBeVisible();
      await expect(page.locator(".completed-case details[open]")).toHaveCount(2);
      await nav.getByRole("button").last().click();
      await expect(heading).toHaveText(exampleCopy[code].after);
      await expect(page.locator(".completed-case")).toContainText(`9 ${copy[code].weeks}`);
      await button(exampleCopy[code].before).click();
    }
  }
  await nav.getByRole("button").first().click();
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
  await button(messages.de.run.reset).click();
  await expect(page.getByRole("navigation")).toHaveCount(0);
  expect(processing).toBe(0);
  if (live) await page.unroute(pattern);
  console.log("Completed example: both perspectives, four languages, source PDF, zero processing calls.");
}

async function liveCases() {
  const t = copy.de;
  const shared = messages.de;
  await button(shared.run.live).click();
  for (const id of ["B", "C", "D", "A"]) {
    phase = `live ${id}`;
    await page.getByRole("button", { name: new RegExp(`Fall ${id}`) }).click();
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
    if (id === "B") {
      await expect(items.nth(7)).toContainText(t.missing);
      await expect(items.nth(8)).toContainText(t.missing);
      await perspective("de", "insurer");
      await wait(page.getByRole("heading", { name: `${t.points} · 2` }));
      await expect(page.getByRole("textbox")).toHaveValue("");
      await perspective("de", "hospital");
      await wait(items.nth(8));
      await items.nth(8).click();
      await button(t.attach).click();
      await expect(items.nth(8)).toContainText(t.present, { timeout: 15_000 });
      const study = await context.request.get(`${origin}/api/uc-001/cases/B/documents/study.pdf`, { maxRedirects: 0 });
      expect(study.ok()).toBe(true);
      await page.locator("input[type=file]:visible").setInputFiles({
        name: "study.pdf", mimeType: "application/pdf", buffer: await study.body(),
      });
      await wait(button(t.uploaded));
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
    } else {
      for (let i = 0; i < 11; i++) {
        await items.nth(i).click();
        await button(shared.accept).click();
        await expect(items.nth(i)).toContainText(t.accepted);
      }
      await page.getByRole("checkbox").check();
      await button(t.ready).click();
      await wait(page.getByText(t.done));
    }
    await perspective("de", "insurer");
    await wait(page.locator(".insurer:visible"));
    await expect(page.getByRole("textbox")).toHaveValue("");
    if (id === "A") await expect(page.getByText(t.confirmed)).toBeVisible();
    if (id === "D") {
      await expect(page.getByRole("heading", { name: `${t.points} · 1` })).toBeVisible();
      await expect(button(t.items[4])).toBeVisible();
    } else await expect(page.getByText(t.none)).toBeVisible();
    await language("fr");
    await wait(page.getByText(copy.fr.notes, { exact: true }));
    await perspective("fr", "hospital");
    await wait(page.locator(".case-index:visible"));
    await language("de");
    await wait(page.getByRole("navigation", { name: t.checklist }));
    console.log(phase, "verified both roles and language switch");
  }
  expect(analyses).toBe(4);
  await button(shared.run.reset).click();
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
