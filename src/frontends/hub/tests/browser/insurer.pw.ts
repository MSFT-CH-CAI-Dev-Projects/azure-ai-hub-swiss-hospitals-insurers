import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { messages, type Language } from "../../src/messages";
import { copy } from "../../src/uc001/copy";
import { outcomes } from "../../src/uc001/outcomes";
import { analyse, openWorkspace } from "./cases";

async function switchTo(page: Page, language: Language, role: "hospital" | "insurer") {
  await page.getByRole("button", { name: new RegExp(`^${language.toUpperCase()} ·`) }).click();
  await page.getByRole("group", { name: messages[language].perspective })
    .getByRole("button").nth(role === "hospital" ? 0 : 1).click();
  await expect(page.locator(role === "hospital" ? ".case-index:visible" : ".insurer:visible")).toBeVisible();
}

for (const width of [390, 1366, 1440, 1920]) {
  test(`insurer at ${width}: same evidence, no extraction on view changes`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 900 });
    const calls = await openWorkspace(page);
    await analyse(page, "C");
    await page.getByRole("button", { name: copy.de.useReport }).click();
    await expect(page.locator(".review-log:visible")).toContainText(copy.de.corrected);
    for (const lang of ["de", "fr", "it", "en"] as const) {
      const t = copy[lang];
      await switchTo(page, lang, "insurer");
      await expect(page.getByText(t.preview)).toBeVisible();
      await expect(page.getByRole("checkbox")).toHaveCount(0);
      await expect(page.getByRole("textbox")).toHaveCount(0);
      await expect(page.locator(".insurer:visible .review-log")).toHaveCount(0);
      await expect(page.getByText(t.none)).toBeVisible();
      await expect(page.getByText(t.examiner, { exact: false }).first()).toBeVisible();
      await expect(page.locator(".sheet-rows:visible > section")).toHaveCount(11);
      await expect(page.locator(".insurer:visible")).toContainText(`ECOG 2 · ${t.files["course_sheet.pdf"]}`);
      await expect(page.getByRole("button", { name: t.keep })).toHaveCount(0);
      await page.getByRole("button", { name: new RegExp(`^${t.items[5]}`) }).press("Enter");
      await expect(page.locator("blockquote:visible")).toHaveCount(2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (lang === "de" || lang === "fr") {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: info.outputPath(`${lang}-insurer.png`), fullPage: true });
      }
      await switchTo(page, lang, "hospital");
      await expect(page.locator(".review-log:visible")).toContainText(t.corrected);
    }
    expect(calls.filter((item) => item.endsWith("/analyse"))).toEqual(["C/analyse"]);
  });
}

test("preview is inspection only; the examiner reviews a confirmed revision", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const calls = await openWorkspace(page);
  const requests: string[] = [];
  page.on("request", req => requests.push(req.postData() ?? ""));
  await analyse(page, "B");
  await page.getByRole("button", { name: outcomes.de.preview }).click();
  const notes = page.getByRole("textbox");
  await expect(page.getByText(copy.de.preview)).toBeVisible();
  await expect(notes).toHaveCount(0);
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await page.getByRole("button", { name: copy.de.items[8], exact: true }).press("Enter");
  await expect(page.locator("blockquote:visible")).toContainText("Je me réfère");
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(result.violations.map((v) => v.id)).toEqual([]);
  await page.getByRole("button", { name: outcomes.de.back }).click();
  await switchTo(page, "fr", "hospital");
  await expect(notes).toHaveCount(0);
  await page.getByRole("button", { name: /9\. Étude/ }).click();
  await page.getByRole("button", { name: copy.fr.attach }).click();
  await expect(page.getByRole("button", { name: /9\. Étude/ })).toContainText(copy.fr.present);
  await switchTo(page, "de", "insurer");
  await expect(notes).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Offene Punkte · 1/ })).toBeVisible();
  await switchTo(page, "de", "hospital");
  await page.getByRole("button", { name: messages.de.accept, exact: true }).click();
  await page.getByRole("button", { name: /8\. Erste/ }).click();
  await page.getByRole("spinbutton").fill("9");
  await page.getByRole("button", { name: messages.de.edit }).click();
  await page.getByRole("button", { name: `${copy.de.previewGroup} (9)` }).click();
  await page.getByRole("button", { name: `${copy.de.acceptGroup} (9)` }).click();
  async function confirm() {
    await page.getByRole("checkbox", { name: copy.de.confirm }).check();
    await page.getByRole("button", { name: copy.de.ready }).click();
    await expect(page.locator(".outcome:visible")).toContainText("9 Wochen");
    await expect(page.locator(".outcome:visible")).toContainText(outcomes.de.study);
    await page.getByRole("button", { name: outcomes.de.next }).click();
    await expect(page.getByText(copy.de.confirmed)).toBeVisible();
  }
  await confirm();
  await page.screenshot({ path: info.outputPath("de-examiner.png"), fullPage: true });
  await notes.fill("Synthetic note");
  await page.getByRole("checkbox").check();
  await expect(page.getByRole("status")).toContainText(outcomes.de.reviewed);
  await switchTo(page, "fr", "insurer");
  await expect(page.getByRole("checkbox")).toBeChecked();
  await expect(notes).toHaveValue("Synthetic note");
  await page.screenshot({ path: info.outputPath("fr-examiner.png"), fullPage: true });
  await page.getByRole("button", { name: messages.fr.hospital }).click();
  await expect(page.locator(".outcome:visible")).toBeVisible();
  await page.screenshot({ path: info.outputPath("fr-ready.png"), fullPage: true });
  await expect(notes).toHaveCount(0);
  await page.getByRole("button", { name: /^DE ·/ }).click();
  await expect(page.locator(".outcome:visible")).toContainText(outcomes.de.ready);
  await page.screenshot({ path: info.outputPath("de-ready.png"), fullPage: true });
  await page.getByRole("button", { name: outcomes.de.reopen }).click();
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await confirm();
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await page.locator(".case-switch:visible summary").click();
  await page.getByRole("button", { name: /Fall A/ }).click();
  await page.getByRole("button", { name: copy.de.analyse }).click();
  await expect(page.getByText(copy.de.preview)).toBeVisible();
  await expect(notes).toHaveCount(0);
  await page.locator(".case-switch:visible summary").click();
  await page.getByRole("button", { name: /Fall B/ }).click();
  await expect(notes).toHaveValue("Synthetic note");
  expect(requests.join("")).not.toContain("Synthetic note");
  expect(calls.filter((p) => p.endsWith("/analyse"))).toEqual(["B/analyse", "A/analyse"]);
  await page.getByRole("button", { name: messages.de.run.reset }).click();
  await page.getByRole("button", { name: messages.de.run.live }).click();
  await expect(page.getByRole("button", { name: copy.de.analyse })).toBeVisible();
  await expect(notes).toHaveCount(0);
  await page.getByRole("button", { name: /Fall B/ }).click();
  await page.getByRole("button", { name: copy.de.analyse }).click();
  await expect(notes).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Offene Punkte · 2/ })).toBeVisible();
});

test.describe("in-flight reviews and retries", () => {
  test("a perspective switch waits for an in-flight correction", async ({ page }) => {
    await openWorkspace(page);
    await analyse(page, "B");
    let finish!: () => void;
    const pause = new Promise<void>((resolve) => { finish = resolve; });
    await page.route("**/B/review", async (route) => {
      await pause;
      await route.fallback();
    });
    await page.getByRole("spinbutton").fill("9");
    await page.getByRole("button", { name: messages.de.edit }).click();
    await page.getByRole("button", { name: messages.de.insurer }).click();
    await expect(page.getByRole("status")).toContainText(copy.de.checking);
    await expect(page.getByRole("button", { name: "Arztbrief · Seite 1" })).toBeVisible();
    await expect(page.getByRole("button", { name: copy.de.analyse })).toHaveCount(0);
    finish();
    await expect(page.getByRole("heading", { name: /Offene Punkte · 1/ })).toBeVisible();
    await expect(page.locator(".insurer:visible")).toContainText("9 Wochen");
  });

  test("stale attachment survives reanalysis; returning to a failed draft needs explicit retry", async ({ page }) => {
    await openWorkspace(page);
    await analyse(page, "B");
    await page.route("**/B/review", (route) =>
      route.fulfill({ status: 409, json: { detail: "STALE_SNAPSHOT" } }), { times: 1 });
    await page.getByRole("button", { name: /9\. Zitierte/ }).click();
    await page.getByRole("button", { name: copy.de.attach }).click();
    await page.getByRole("button", { name: copy.de.rerun }).click();
    await expect(page.getByRole("button", { name: /9\. Zitierte/ })).toContainText(copy.de.present);
    let attempts = 0;
    await page.route("**/B/present", (route) => {
      attempts++;
      return attempts === 1 ? route.fulfill({ status: 503, json: {} }) : route.fallback();
    });
    await page.getByRole("button", { name: messages.de.insurer }).click();
    await expect(page.getByRole("alert")).toHaveText(copy.de.failed);
    await expect(page.getByRole("button", { name: copy.de.prepared })).toBeVisible();
    await page.locator(".case-switch:visible summary").click();
    await page.getByRole("button", { name: /Fall A/ }).click();
    await page.getByRole("button", { name: /Fall B/ }).click();
    await expect(page.getByRole("alert")).toHaveText(copy.de.failed);
    expect(attempts).toBe(1);
    await page.getByRole("button", { name: messages.de.retry }).click();
    await expect(page.getByRole("heading", { name: /Offene Punkte · 1/ })).toBeVisible();
  });
});

test("reset discards a pending response and no draft survives sign-out", async ({ page }) => {
  await openWorkspace(page);
  await analyse(page, "B");
  let release!: () => void;
  const waiting = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/B/present", async (route) => {
    await waiting;
    await route.fulfill({ status: 503, json: { detail: "PRESENTATION_INVALID" } });
  });
  const started = page.waitForRequest("**/B/present");
  await page.getByRole("button", { name: messages.de.insurer }).click();
  await started;
  await page.getByRole("button", { name: messages.de.run.reset }).click();
  release();
  await page.getByRole("button", { name: messages.de.run.live }).click();
  await expect(page.getByRole("button", { name: copy.de.analyse })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.getByRole("button", { name: copy.de.analyse }).click();
  await expect(page.getByText(copy.de.preview)).toBeVisible();
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await page.route("**/.auth/logout", (route) => route.fulfill({ body: "Signed out" }));
  await page.getByRole("button", { name: messages.de.run.signOut }).click();
  await expect(page).toHaveURL(/\/\.auth\/logout$/);
  await expect(page.getByRole("textbox")).toHaveCount(0);
});
