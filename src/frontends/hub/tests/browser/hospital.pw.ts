import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { messages } from "../../src/messages";
import { copy } from "../../src/uc001/copy";
import { stages } from "../../src/uc001/stages";
import { analyse, openWorkspace, root } from "./cases";

const t = copy.de;
const labels = messages.de;

test("case cues precede analysis and the real waiting state hides earlier choices", async ({ page }) => {
  await openWorkspace(page);
  for (const lang of ["de", "fr", "it", "en"] as const) {
    await page.getByRole("button", { name: new RegExp(`^${lang.toUpperCase()} ·`) }).click();
    for (let i = 0; i < 4; i++) {
      await page.locator(".case-rail:visible button").nth(i).click();
      await expect(page.locator(".stage:visible")).toContainText(stages[lang].cues[i]!);
    }
  }
  await page.locator(".case-rail:visible button").nth(2).click();
  for (const key of ["request_form.pdf", "course_sheet.pdf"] as const) {
    await page.getByRole("button", { name: `${copy.en.files[key]} · Page 1` }).press("Enter");
    await expect(page.locator("dialog iframe")).toHaveAttribute("src", `/api/uc-001/cases/C/documents/${key}#page=1`);
    await page.keyboard.press("Escape");
  }
  let finish!: () => void;
  const pause = new Promise<void>(resolve => { finish = resolve; });
  await page.route("**/C/analyse", async route => { await pause; await route.fallback(); });
  await page.getByRole("button", { name: copy.en.analyse }).click();
  await expect(page.getByRole("status")).toContainText(stages.en.analyse);
  await expect(page.locator(".case-rail:visible, .evidence:visible")).toHaveCount(0);
  finish();
  await expect(page.locator(".case-detail:visible")).toBeVisible();
  await expect(page.locator(".case-rail:visible")).toHaveCount(0);
  await expect(page.locator(".stage:visible")).toContainText(stages.en.clarify);
});

test("resuming a case keeps the reviewed package even when metadata is unavailable", async ({ page }) => {
  const calls = await openWorkspace(page);
  await analyse(page, "B");
  await page.getByRole("spinbutton").fill("9");
  await page.getByRole("button", { name: labels.edit }).click();
  await expect(page.locator(".review-log:visible")).toContainText(t.corrected);
  await page.getByRole("button", { name: labels.run.back }).click();
  await page.route("**/api/uc-001/cases", route => route.fulfill({ status: 503 }));
  await page.getByRole("button", { name: labels.run.resume }).click();
  await expect(page.locator(".review-log:visible")).toContainText(t.corrected);
  expect(calls.filter(p => p.endsWith("/analyse"))).toEqual(["B/analyse"]);
});

test("A: open a second page with the keyboard, check every item and explicitly confirm", async ({ page }) => {
  await openWorkspace(page);
  await analyse(page, "A");
  const items = page.getByRole("navigation").getByRole("button");
  await items.nth(5).press("Enter");
  await page.getByRole("button", { name: "Verlaufsblatt · Seite 2" }).first().press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator("iframe")).toHaveAttribute("src", /course_sheet.pdf#page=2$/);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  for (let i = 0; i < 11; i++) {
    await items.nth(i).press("Enter");
    await page.getByRole("button", { name: labels.accept }).press("Enter");
    await expect(items.nth(i)).toContainText(t.accepted);
  }
  const ready = page.getByRole("button", { name: t.ready });
  await expect(ready).toBeDisabled();
  await page.getByRole("checkbox").press("Space");
  await ready.press("Enter");
  await expect(page.getByText(t.done)).toBeVisible();
  await expect(page.locator(".stage:visible")).toContainText(stages.de.ready);
});

test("B: correction and both study paths keep the letter separate and reopen publication", async ({ page }) => {
  const calls = await openWorkspace(page);
  await analyse(page, "B");
  await page.getByRole("spinbutton").fill("9");
  await page.getByRole("button", { name: labels.edit }).press("Enter");
  await expect(page.getByText("9 Wochen", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: labels.accept })).toHaveCount(0);
  const publication = page.getByRole("button", { name: /9\. Zitierte/ });
  await publication.click();
  await expect(page.getByText(t.absent)).toBeVisible();
  await page.getByRole("button", { name: t.attach }).click();
  await expect(publication).toContainText(t.present);
  await page.getByRole("button", { name: labels.accept }).click();
  await expect(publication).toContainText(t.accepted);
  const file = page.locator("input[type=file]:visible");
  await file.setInputFiles({ name: "study.pdf", mimeType: "application/pdf", buffer: Buffer.from("invalid") });
  await expect(page.getByRole("alert")).toHaveText(t.invalidPdf);
  await file.setInputFiles(`${root}/B/available/study.pdf`);
  await expect(publication).not.toContainText(t.accepted);
  await expect(page.getByRole("button", { name: /8\. Erste/ })).toContainText(t.corrected);
  await page.getByRole("button", { name: t.uploaded }).click();
  await expect(page.getByRole("dialog").locator("iframe")).toHaveAttribute("src", /^blob:.*#page=1$/);
  await page.getByRole("button", { name: t.close }).click();
  expect(calls.filter((p) => /analyse|present/.test(p))).toEqual(["B/analyse", "B/present"]);
  await page.route("**/B/review", (route) => route.fulfill({ status: 409, json: { detail: "STALE_SNAPSHOT" } }));
  await page.getByRole("button", { name: labels.accept }).click();
  await page.getByRole("button", { name: t.rerun }).click();
  await expect(publication).toContainText(t.present);
  await expect(page.getByRole("button", { name: /8\. Erste/ })).toContainText(t.corrected);
  await page.getByRole("button", { name: /8\. Erste/ }).click();
  await expect(page.getByRole("button", { name: t.uploaded })).toHaveCount(0);
});

for (const width of [390, 1366, 1440, 1920]) {
  test(`C: source choices and review at ${width}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 900 });
    await openWorkspace(page);
    await analyse(page, "C");
    for (const language of ["de", "fr"] as const) {
      await page.getByRole("button", { name: new RegExp(`^${language.toUpperCase()} ·`) }).click();
      await expect(page.getByRole("button", { name: copy[language].keep })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath(`${language}-hospital.png`), fullPage: true });
    }
    await page.getByRole("button", { name: /^DE ·/ }).click();
    await page.getByRole("button", { name: t.keep }).press("Enter");
    await expect(page.locator(".review-log:visible")).toContainText(t.accepted);
    await page.getByRole("button", { name: t.useReport }).press("Enter");
    await expect(page.locator(".review-log:visible")).toContainText(t.corrected);
    await expect(page.locator(".finding-values:visible")).toContainText("ECOG 2 · Verlaufsblatt");
    await page.getByRole("button", { name: labels.reject }).press("Enter");
    await expect(page.locator(".review-log:visible")).toContainText(t.dismissed);
    await expect(page.getByRole("heading", { name: /Widerspruch/ })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map(({ id }) => id)).toEqual([]);
  });
}

test("D: no invented history, process loss requires a fresh explicit analysis", async ({ page }) => {
  const calls = await openWorkspace(page);
  await analyse(page, "D");
  await expect(page.getByText(t.notFound)).toBeVisible();
  await page.route("**/D/review", (route) => route.fulfill({ status: 409, json: { detail: "STALE_SNAPSHOT" } }));
  await page.getByRole("button", { name: labels.reject }).click();
  await expect(page.getByRole("alert")).toHaveText(t.stale);
  await expect(page.getByRole("navigation")).toHaveCount(0);
  expect(calls.filter((p) => p.endsWith("/analyse"))).toHaveLength(1);
  await page.getByRole("button", { name: t.rerun }).click();
  await expect(page.getByText(t.notFound)).toBeVisible();
  expect(calls.filter((p) => p.endsWith("/analyse"))).toHaveLength(2);
});
