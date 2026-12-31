import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { messages } from "../../src/messages";
import { copy } from "../../src/uc001/copy";
import { stages } from "../../src/uc001/stages";
import { outcomes } from "../../src/uc001/outcomes";
import { corrections } from "../../src/uc001/correctionCopy";
import { analyse, openWorkspace, root } from "./cases";

const t = copy.de;
const labels = messages.de;

test("a separate correction exercise never enters the real request", async ({ page }) => {
  const calls = await openWorkspace(page);
  await page.getByRole("button", { name: /Fall B/ }).click();
  for (const lang of ["de", "fr", "it", "en"] as const) {
    await page.getByRole("button", { name: new RegExp(`^${lang.toUpperCase()} ·`) }).click();
    await expect(page.locator(".practice:visible summary")).toHaveText(corrections[lang].practice);
  }
  await page.locator(".practice:visible summary").press("Enter");
  await page.getByRole("spinbutton").fill("120");
  await page.getByRole("button", { name: corrections.en.save }).click();
  await expect(page.getByRole("status")).toContainText(corrections.en.match);
  expect(calls).toEqual([]);
  await page.getByRole("button", { name: copy.en.analyse }).click();
  await expect(page.locator(".case-index:visible > p")).toContainText("0 / 11");
  await expect(page.locator(".practice")).toHaveCount(0);
});

test("the physician repairs a missed dose against the original; verbal changes stay private", async ({ page }, info) => {
  const requests: string[] = [];
  page.on("request", req => requests.push(req.postData() ?? ""));
  await openWorkspace(page, { missedDose: true });
  await analyse(page, "B");
  const form = page.locator(".correction:visible");
  await form.locator("summary").press("Enter");
  await form.getByLabel(corrections.de.drug).fill("Exempline B");
  await form.getByLabel(corrections.de.amount).fill("12");
  await form.getByLabel(corrections.de.interval).fill("3");
  await form.getByRole("button").click();
  await expect(page.getByRole("alert")).toContainText(t.sourceMismatch);
  await form.getByLabel(corrections.de.amount).fill("120");
  await form.getByRole("button").click();
  const working = page.locator(".finding-values:visible");
  await expect(working).toContainText("120 mg toutes les 3 semaines");
  await expect(working).toContainText(corrections.de.noValue);
  await page.locator(".evidence:visible blockquote button").first().click();
  await expect(page.locator("dialog iframe")).toHaveAttribute("src", /physician_letter.pdf#page=1/);
  await page.keyboard.press("Escape");
  for (const lang of ["de", "fr"] as const) {
    await page.getByRole("button", { name: new RegExp(`^${lang.toUpperCase()} ·`) }).click();
    for (const role of ["hospital", "insurer"] as const) {
      await page.locator(".perspectives button").nth(role === "hospital" ? 0 : 1).click();
      await expect(page.locator(".finding-values:visible strong").first()).toContainText("120 mg");
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({path: info.outputPath(`${lang}-${role}-correction.png`),fullPage:true});
    }
  }
  await page.getByRole("button", { name: messages.fr.hospital }).click();
  await form.locator("summary").click();
  await form.getByRole("combobox").selectOption("verbal");
  await form.getByLabel(corrections.fr.drug).fill("Private synthetic change");
  await form.getByLabel(corrections.fr.amount).fill("100");
  await form.getByLabel(corrections.fr.interval).fill("3");
  await form.getByRole("button").click();
  await expect(working).toContainText("Private synthetic change");
  await form.locator("summary").click();
  await form.getByRole("combobox").selectOption("source");
  await expect(form.getByLabel(corrections.fr.drug)).not.toHaveValue("Private synthetic change");
  await expect(form.getByLabel(corrections.fr.amount)).toHaveValue("");
  await page.getByRole("button", { name: messages.fr.insurer }).click();
  await expect(page.locator(".insurer:visible")).toContainText(corrections.fr.pending);
  await expect(page.locator(".insurer:visible")).not.toContainText("Private synthetic change");
  expect(requests.join("")).not.toContain("Private synthetic change");
  await page.getByRole("button", { name: messages.fr.hospital }).click();
  await page.getByRole("button", { name: corrections.fr.withdraw }).click();
  await expect(working).not.toContainText("Private synthetic change");
  await expect(page.locator(".case-index:visible > p")).toContainText("0 / 11");
});

test("changed evidence needs fresh individual review after a stale run", async ({ page }) => {
  await openWorkspace(page, { changeDiagnosisOnRerun: true });
  await analyse(page, "A");
  await page.getByRole("button", { name: /4\. Diagnose/ }).click();
  await page.getByRole("button", { name: labels.reject }).click();
  await page.getByRole("textbox").fill("Obsolete disagreement");
  await page.route("**/A/review", route =>
    route.fulfill({ status: 409, json: { detail: "STALE_SNAPSHOT" } }), { times: 1 });
  await page.getByRole("button", { name: labels.accept, exact: true }).click();
  await page.getByRole("button", { name: t.rerun }).click();
  await page.getByRole("button", { name: `${t.previewGroup} (10)` }).click();
  await expect(page.getByRole("dialog").locator("summary").filter({ hasText: /^Diagnose/ })).toHaveCount(0);
  await page.getByRole("button", { name: `${t.acceptGroup} (10)` }).click();
  await expect(page.locator(".case-index:visible > p")).toContainText("10 / 11");
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await expect(page.getByRole("button", { name: t.ready })).toHaveCount(0);
  await page.getByRole("button", { name: labels.accept, exact: true }).click();
  await expect(page.getByRole("button", { name: t.ready })).toBeDisabled();
});

test("group review shows evidence and never confirms the request", async ({ page }) => {
  const calls = await openWorkspace(page);
  await analyse(page, "A");
  await page.getByRole("button", { name: `${t.previewGroup} (11)` }).click();
  const dialog = page.getByRole("dialog", { name: t.previewGroup });
  await expect(dialog.locator("details")).toHaveCount(11);
  await dialog.locator("summary").first().click();
  await dialog.locator("blockquote button").first().click();
  await expect(page.getByRole("dialog").locator("iframe")).toBeVisible();
  await page.keyboard.press("Escape");
  await dialog.getByRole("button", { name: `${t.acceptGroup} (11)` }).click();
  await expect(page.getByRole("button", { name: t.ready })).toBeDisabled();
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  expect(calls.filter(path => path.endsWith("/review"))).toEqual(["A/review"]);
});

test("B keeps both exceptions individual, including the newly matched study", async ({ page }) => {
  await openWorkspace(page);
  await analyse(page, "B");
  await expect(page.getByRole("button", { name: labels.accept, exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: /9\. Zitierte/ }).click();
  await page.getByRole("button", { name: t.attach }).click();
  await expect(page.getByRole("button", { name: /9\. Zitierte/ })).toContainText(t.present);
  await page.getByRole("button", { name: `${t.previewGroup} (9)` }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator("summary")).toHaveCount(9);
  await expect(dialog).not.toContainText(t.items[8]!);
  await dialog.getByRole("button", { name: `${t.acceptGroup} (9)` }).click();
  await expect(page.locator(".case-index:visible > p")).toContainText("9 / 11");
  await expect(page.getByRole("button", { name: /9\. Zitierte/ })).not.toContainText(t.accepted);
  await expect(page.getByRole("button", { name: /8\. Erste/ })).toContainText(t.missing);
  await expect(page.getByRole("button", { name: t.ready })).toHaveCount(0);
});

test("dismissal remains private and failed group changes are atomic", async ({ page }) => {
  await openWorkspace(page);
  const requests: string[] = [];
  page.on("request", request => requests.push(request.postData() ?? ""));
  await analyse(page, "C");
  await expect(page.getByRole("button", { name: `${t.previewGroup} (10)` })).toBeVisible();
  await page.getByRole("button", { name: t.useReport }).click();
  await expect(page.locator(".review-log:visible")).toContainText(t.corrected);
  await page.getByRole("button", { name: /1\. Arzneimittel/ }).click();
  await page.getByRole("button", { name: labels.reject }).click();
  const reason = page.getByRole("textbox", { name: t.disagreement });
  await reason.fill("Synthetic disagreement");
  await expect(reason).toHaveAttribute("spellcheck", "false");
  await page.route("**/C/review", route => route.fulfill({ status: 503, json: {} }), { times: 1 });
  const preview = page.getByRole("button", { name: `${t.previewGroup} (9)` });
  await preview.click();
  await page.getByRole("button", { name: `${t.acceptGroup} (9)` }).click();
  await expect(page.getByRole("alert")).toContainText(t.failed);
  await expect(preview).toBeVisible();
  await expect(reason).toHaveValue("Synthetic disagreement");
  await page.getByRole("button", { name: labels.insurer }).click();
  await expect(page.locator(".insurer:visible")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Synthetic disagreement");
  await page.getByRole("button", { name: labels.hospital }).click();
  await expect(reason).toHaveValue("Synthetic disagreement");
  expect(requests.join("")).not.toContain("Synthetic disagreement");
  await page.getByRole("button", { name: labels.run.reset }).click();
  await page.getByRole("button", { name: labels.run.live }).click();
  await analyse(page, "C");
  await expect(page.getByRole("textbox")).toHaveCount(0);
});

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
  await expect(page.getByRole("status")).toContainText("Document Intelligence");
  await expect(page.getByRole("status").locator("img")).toHaveCount(3);
  await expect(page.locator(".case-rail:visible, .evidence:visible")).toHaveCount(0);
  finish();
  await expect(page.locator(".case-detail:visible")).toBeVisible();
  await expect(page.locator(".case-rail:visible")).toHaveCount(0);
  await expect(page.locator(".stage:visible")).toContainText(stages.en.clarify);
  await expect(page.locator(".finding-values:visible .origin.rule")).toBeVisible();
  await page.locator(".finding-values:visible .origin-detail summary").first().press("Enter");
  await expect(page.locator(".finding-values:visible .origin-detail[open]")).toContainText("numbered passages");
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

test("A: dismissing a supported finding counts as reviewed, not resolved", async ({ page }) => {
  await openWorkspace(page);
  await analyse(page, "A");
  await expect(page.getByText(stages.de.change)).toHaveCount(0);
  await page.getByRole("button", { name: labels.reject }).click();
  await page.getByRole("button", { name: `${t.previewGroup} (10)` }).click();
  await page.getByRole("button", { name: `${t.acceptGroup} (10)` }).click();
  await page.getByRole("button", { name: outcomes.de.finish }).click();
  const outcome = page.locator(".outcome:visible");
  await expect(outcome).toContainText("11 / 11 geprüft");
  await expect(outcome).toContainText("10 geklärt · Offene Punkte: 1");
  await expect(page.locator(".recap")).toHaveCount(0);
  await page.getByRole("button", { name: /Arzneimittel und Dosis/ }).click();
  await expect(page.getByRole("textbox")).toBeVisible();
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
  await expect(page.locator(".outcome:visible")).toContainText(outcomes.de.ready);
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
      await page.getByRole("button", { name: `${copy[language].previewGroup} (10)` }).click();
      await expect(page.getByRole("dialog").locator("summary")).toHaveCount(10);
      await page.screenshot({ path: info.outputPath(`${language}-group.png`) });
      await page.keyboard.press("Escape");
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

test("the open outcome survives language and role changes without hiding a conflict", async ({ page }) => {
  await openWorkspace(page);
  await analyse(page, "C");
  await page.getByRole("button", { name: labels.reject }).click();
  await page.getByRole("textbox").fill("Private reason");
  await page.getByRole("button", { name: outcomes.de.finish }).click();
  await expect(page.locator(".outcome:visible")).toContainText(`${t.conflict} · ${t.dismissed}`);
  await page.getByRole("button", { name: /^EN ·/ }).click();
  await expect(page.locator(".outcome:visible")).toContainText(copy.en.conflict);
  await page.getByRole("button", { name: messages.en.insurer }).click();
  await expect(page.locator(".sheet-rows:visible")).toContainText(copy.en.conflict);
  await expect(page.locator(".insurer:visible")).not.toContainText(copy.en.dismissed);
  await page.getByRole("button", { name: outcomes.en.back }).click();
  await page.getByRole("button", { name: outcomes.en.resume }).click();
  await expect(page.getByRole("textbox")).toHaveValue("Private reason");
});

test("an unreadable page is not a successful negative finding", async ({ page }) => {
  await openWorkspace(page, { unreadable: true });
  await analyse(page, "D");
  await page.getByRole("button", { name: outcomes.de.finish }).click();
  const summary = page.locator(".outcome:visible");
  await expect(summary).toContainText(t.unreadable);
  await expect(summary).not.toContainText(outcomes.de.history);
  await expect(summary).not.toContainText(outcomes.de.read);
});

test("D: no invented history, process loss requires a fresh explicit analysis", async ({ page }) => {
  const calls = await openWorkspace(page);
  await analyse(page, "D");
  await expect(page.getByText(t.notFound)).toBeVisible();
  await expect(page.getByRole("button", { name: labels.accept, exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: `${t.previewGroup} (10)` })).toBeVisible();
  await page.getByRole("button", { name: outcomes.de.finish }).click();
  await expect(page.locator(".outcome:visible")).toContainText(outcomes.de.history);
  await expect(page.getByRole("button", { name: outcomes.de.next })).toHaveCount(0);
  await page.getByRole("button", { name: outcomes.de.resume }).click();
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
