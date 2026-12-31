import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { messages } from "../../src/messages";
import { copy } from "../../src/uc001/copy";
import { exampleCopy } from "../../src/uc001/exampleCopy";
import { stages } from "../../src/uc001/stages";
import { outcomes } from "../../src/uc001/outcomes";
import { root } from "./cases";
import { descriptor } from "./example";

for (const width of [390, 1366, 1440, 1920]) {
  test(`reviewed Case B at ${width} needs no live processing`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 900 });
    const requests: string[] = [];
    await page.route("**/api/**", (route) => {
      const url = new URL(route.request().url());
      requests.push(`${route.request().method()} ${url.pathname}`);
      if (url.pathname === "/api/demos") return route.fulfill({
        json: [{ id: "uc-001", perspectives: ["hospital", "insurer"] }],
      });
      if (url.pathname === "/api/uc-001/completed") return route.fulfill({ json: { runs: [descriptor] } });
      if (url.pathname === `/api/uc-001/completed/${descriptor.runId}`) return route.fulfill({
        json: { ...JSON.parse(readFileSync(`${root}/completed/B.json`, "utf8")), runId: descriptor.runId },
      });
      if (url.pathname.endsWith("/documents/physician_letter.pdf")) {
        return route.fulfill({ path: `${root}/B/physician_letter.pdf`, contentType: "application/pdf" });
      }
      return route.abort();
    });
    await page.goto("/");
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await expect(page.getByRole("listitem")).toContainText(copy.de.title);
    await expect(page.locator(".service-line img")).toHaveCount(3);
    await page.screenshot({ path: info.outputPath("de-catalog.png"), fullPage: true });
    await page.getByRole("listitem").getByRole("button").click();
    await expect(page).toHaveURL(/\/demos\/uc-001$/);
    await page.getByRole("button", { name: messages.de.run.explore }).press("Enter");
    await page.getByRole("button", { name: /UC-001-B-2026-12-23/ }).press("Enter");
    const nav = page.getByRole("navigation");
    const heading = page.getByRole("heading", { level: 2 });
    await expect(nav.getByRole("button")).toHaveCount(8);
    await expect(heading).toHaveText(exampleCopy.de.before);
    await expect(page.locator(".completed-case details[open]")).toHaveCount(2);
    await nav.getByRole("button").last().click();
    for (const lang of ["de", "fr", "it", "en"] as const) {
      await page.getByRole("button", { name: new RegExp(`^${lang.toUpperCase()} ·`) }).click();
      const e = exampleCopy[lang];
      const t = copy[lang];
      const s = stages[lang];
      await expect(nav.locator("strong").filter({ hasNotText: descriptor.caseId + " ·" }))
        .toHaveText([s.prepare, s.check, s.clarify, s.ready, s.draft]);
      for (const role of ["hospital", "insurer"] as const) {
        await page.getByRole("group", { name: messages[lang].perspective }).getByRole("button")
          .nth(role === "hospital" ? 0 : 1).click();
        await expect(heading).toHaveText(e.after);
        await expect(page.locator(".recorded-recap")).toContainText(outcomes[lang].recordedEnd);
        await expect(page.getByRole("button", { name: outcomes[lang].finishReview })).toHaveCount(0);
        await expect(page.locator(".step-kind")).toContainText(role === "hospital" ? t.physician : t.examiner);
        await expect(page.locator("header").getByText(messages[lang].run.label)).toBeVisible();
        await expect(page.locator(".completed-case")).toContainText(`9 ${t.weeks}`);
        await expect(page.locator(".completed-case .origin.script")).toBeVisible();
        await expect(page.locator(".completed-case > details[open] .origin.rule")).toBeVisible();
        await expect(page.getByText(`${e.original}: ${t.missing} → ${e.after}: ${t.present}`)).toHaveCount(2);
        await expect(page.getByRole("textbox")).toHaveCount(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        if (lang === "de" || lang === "fr") {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({ path: info.outputPath(`${lang}-${role}-replay.png`), fullPage: true });
        }
        await page.getByRole("button", { name: e.before, exact: true }).press("Enter");
        await expect(page.locator(".completed-case details[open]")).toHaveCount(2);
        await expect(page.getByText(e.checksText, { exact: false })).toBeVisible();
        await nav.getByRole("button").last().click();
      }
    }
    for (const index of [6, 5, 4, 3, 2, 1, 0]) {
      await nav.getByRole("button").nth(index).press("Enter");
      await expect(nav.getByRole("button").nth(index)).toHaveAttribute("aria-current", "step");
      if (index === 5) await expect(page.locator("blockquote")).toContainText("Exempline B");
      if (index === 2) {
        await expect(page.locator(".completed-case")).not.toContainText(copy.en.points);
        await expect(page.locator(".completed-case summary")).not.toContainText([copy.en.missing]);
      }
      if (index === 1) await expect(page.locator(".ocr-text")).toContainText("Je me réfère");
    }
    await page.getByRole("button", { name: "Physician letter · Page 1" }).click();
    await expect(page.getByRole("dialog").locator("iframe")).toHaveAttribute("src", /physician_letter.pdf#page=1$/);
    await page.keyboard.press("Escape");
    await nav.getByRole("button").last().click();
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map(({ id }) => id)).toEqual([]);
    expect(requests.filter((r) => !r.includes("/documents/"))).toEqual([
      "GET /api/demos", "GET /api/uc-001/completed", `GET /api/uc-001/completed/${descriptor.runId}`,
    ]);
  });
}
