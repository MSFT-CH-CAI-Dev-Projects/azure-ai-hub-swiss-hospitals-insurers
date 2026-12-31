import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { messages, type Language } from "../../src/messages";
import { descriptor, example } from "./example";

const entries = [
  { id: "uc-001", perspectives: ["insurer", "hospital"] },
  { id: "uc-002", perspectives: ["hospital"] },
];

async function chooseLanguage(page: Page, lang: Language) {
  const button = page.getByRole("button", { name: new RegExp(`^${lang.toUpperCase()} ·`) });
  await button.click();
  await expect(page.locator("html")).toHaveAttribute("lang", lang);
  await expect(button).toHaveAttribute("aria-pressed", "true");
}

async function checkScreen(page: Page, info: TestInfo, name: string) {
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true, animations: "disabled" });
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([]);
}

const sizes = [
  { width: 1366, height: 768 }, { width: 1920, height: 1080 },
  { width: 1440, height: 900 }, { width: 390, height: 844 },
];
for (const size of sizes) {
  for (const lang of ["de", "fr", "it", "en"] as const) {
    test(`${lang} at ${size.width}: catalog and review`, async ({ page }, info) => {
      await page.setViewportSize(size);
      const t = messages[lang];
      let next = 0;
      await page.route("**/api/demos", (route) => {
        next++;
        if (next === 1) return route.fulfill({ json: [] });
        if (next === 2) return route.fulfill({ status: 503 });
        return route.fulfill({ json: entries });
      });
      await page.goto("/tests/browser/index.html");
      await expect(page.getByText(messages.de.empty)).toBeVisible();
      await chooseLanguage(page, lang);
      await expect(page.getByText(t.synthetic)).toBeVisible();
      await expect(page.getByText(t.empty)).toBeVisible();
      await expect.poll(() => page.locator(".hero img").evaluate(
        (img: HTMLImageElement) => img.naturalWidth,
      )).toBeGreaterThan(0);
      await checkScreen(page, info, "empty");
      await page.getByRole("button", { name: t.refresh }).click();
      await expect(page.getByRole("alert")).toContainText(t.error);
      await checkScreen(page, info, "error");
      await page.getByRole("button", { name: t.retry }).click();
      const items = page.getByRole("listitem");
      await expect(items).toHaveCount(2);
      await expect(items.first()).toContainText(t.short.insurer);
      await expect(items.last()).not.toContainText(t.short.insurer);
      await expect(items.first()).toContainText("Azure AI Document Intelligence");
      const extra = items.last().getByText(/Azure Storage/);
      await expect(extra).toBeHidden();
      const toggle = items.last().locator("summary");
      await expect(toggle).toHaveText(`+2 ${t.moreServices}`);
      await toggle.press("Enter");
      await expect(extra).toBeVisible();
      await expect(page).toHaveURL(/\/$/);
      await page.evaluate(() => window.scrollTo(0, 0));
      await checkScreen(page, info, "catalog");
      await toggle.press("Space");
      await expect(extra).toBeHidden();

      await items.first().getByRole("button").click();
      await expect(page).toHaveURL(/\/demos\/uc-001$/);
      await page.getByRole("button", { name: t.run.live }).click();
      await page.getByRole("combobox").selectOption("B");
      const switches = page.getByRole("group", { name: t.perspective });
      await expect(switches.getByRole("button").first()).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByText(t.unreviewed)).toBeVisible();
      const reviewer = page.getByText(t.review, { exact: false });
      const physician = await reviewer.innerText();
      await checkScreen(page, info, "hospital");
      await switches.getByRole("button").last().click();
      await expect(switches.getByRole("button").last()).toHaveAttribute("aria-pressed", "true");
      await expect.poll(() => switches.getByRole("button").last().evaluate((button) => {
        const header = button.closest("header");
        return header && getComputedStyle(header).borderBottomColor === getComputedStyle(button).color;
      })).toBe(true);
      await expect(page.getByRole("combobox")).toHaveValue("B");
      await expect(reviewer).not.toHaveText(physician);
      await expect(page.getByText("01.12.2026 · 11:30")).toBeVisible();
      await checkScreen(page, info, "insurer");
      await chooseLanguage(page, lang === "en" ? "de" : "en");
      await expect(page.getByRole("combobox")).toHaveValue("B");
      await expect(page.locator("header")).toHaveAttribute("data-perspective", "insurer");
      expect(next).toBe(3);
    });
  }
}

test("keyboard navigation, review actions, history and single perspective", async ({ page }) => {
  await page.route("**/api/demos", (route) => route.fulfill({ json: entries }));
  await page.goto("/tests/browser/index.html");
  const items = page.getByRole("listitem");
  await expect(items).toHaveCount(2);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /^DE/ })).toBeFocused();
  for (let i = 0; i < 5; i++) await page.keyboard.press("Tab");
  await expect(items.first().getByRole("button")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: messages.de.home })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: messages.de.run.live })).toBeFocused();
  await page.keyboard.press("Enter");
  for (let i = 0; i < 5; i++) await page.keyboard.press("Tab");
  await expect(page.getByRole("combobox")).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Voir l’étude en annexe.")).toBeVisible();
  for (const action of ["accept", "edit", "reject"] as const) {
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await expect(page.locator("output")).toHaveText(messages.de[action]);
  }
  await page.goBack();
  await expect(page.getByRole("button", { name: messages.de.run.resume })).toBeVisible();
  await page.goBack();
  await items.last().locator(".entry").click();
  await expect(page.locator(".indicator")).toContainText(messages.de.hospital);
  await expect(page.locator(".mode-intro")).not.toContainText(messages.de.short.insurer);
  await page.getByRole("button", { name: messages.de.guide.architecture }).click();
  await expect(page.getByRole("dialog")).toContainText("Azure AI Search");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("group", { name: messages.de.perspective })).toHaveCount(0);
  await page.getByRole("button", { name: messages.de.home }).click();
  await expect(items).toHaveCount(2);
  await items.first().locator(".entry").click();
  await page.getByRole("button", { name: messages.de.run.resume }).click();
  await expect(page.locator("output")).toHaveText(messages.de.reject);
});

for (const width of [1440, 390]) {
  test(`completed run at ${width}: sources, languages, roles and isolated live state`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    const requests: string[] = [];
    await page.route("**/api/**", (route) => {
      const path = new URL(route.request().url()).pathname;
      requests.push(path);
      if (path === "/api/demos") return route.fulfill({ json: entries });
      if (path === "/api/uc-001/completed") return route.fulfill({ json: { runs: [descriptor] } });
      if (path === `/api/uc-001/completed/${descriptor.runId}`) return route.fulfill({ json: example });
      return route.abort();
    });
    await page.goto("/tests/browser/index.html");
    await page.getByRole("listitem").first().getByRole("button").click();
    const de = messages.de;
    await expect(page.getByRole("combobox")).toHaveCount(0);
    await checkScreen(page, info, "chooser");
    await page.getByRole("button", { name: de.run.live }).click();
    await page.getByRole("combobox").selectOption("B");
    await page.getByRole("button", { name: de.accept }).click();
    await expect(page.getByRole("button", { name: de.run.explore })).toHaveCount(0);
    await page.getByRole("button", { name: de.run.back }).click();
    await page.getByRole("button", { name: de.run.explore }).press("Enter");
    await expect(page.getByRole("navigation")).toHaveCount(0);
    await expect(page.locator(".run-name")).toContainText("23.12.2026");
    await expect(page.locator(".run-name")).not.toContainText("00:00");
    await page.locator(".run-list button").press("Enter");
    const nav = page.getByRole("navigation");
    await expect(nav.getByRole("button").last()).toHaveAttribute("aria-current", "step");
    await expect(page.getByRole("combobox")).not.toBeVisible();
    await expect(page.getByRole("button", { name: de.accept })).not.toBeVisible();
    for (const lang of ["de", "fr", "it", "en"] as const) {
      await chooseLanguage(page, lang);
      const t = messages[lang];
      await expect(page.locator("header")).toContainText(t.run.label);
      for (const role of ["hospital", "insurer"] as const) {
        await page.getByRole("group", { name: t.perspective }).getByRole("button")
          .nth(role === "hospital" ? 0 : 1).click();
        await expect(page.getByRole("heading", { level: 2 })).toHaveText(example.variants[lang][role].draft.title);
        await expect(page.locator(".step-kind")).toContainText(example.variants[lang][role].draft.reviewer);
        if (lang === "de" || lang === "fr") await checkScreen(page, info, `${lang}-${role}-completed`);
      }
    }
    await page.locator(".sources button:visible").press("Enter");
    await expect(nav.getByRole("button").first()).toHaveAttribute("aria-current", "step");
    await expect(page.getByRole("heading", { level: 2 })).toBeFocused();
    await expect(page.getByText(/Je me réfère/)).toBeVisible();
    await chooseLanguage(page, "de");
    await expect(page.getByText(/Je me réfère/)).toBeVisible();
    await nav.getByRole("button").nth(1).click();
    await page.setViewportSize({ width, height: 384 });
    await page.locator(".architecture").click();
    const scroll = await page.evaluate(() => scrollY);
    await expect(page.getByRole("dialog")).toContainText(de.guide.replay);
    await expect(page.locator(".components .service")).toHaveCount(0);
    await expect(page.locator(".components")).toContainText(de.guide.package);
    await expect(page.getByRole("dialog")).toContainText("Der Dienst las");
    await page.keyboard.press("End");
    await expect(page.getByRole("dialog").locator(".run-label")).toBeInViewport();
    await page.keyboard.press("Escape");
    await expect(page.locator(".architecture")).toBeFocused();
    await expect(page.locator(".architecture")).toBeInViewport();
    expect(await page.evaluate(() => scrollY)).toBe(scroll);
    await page.setViewportSize({ width, height: 900 });
    await expect(nav.getByRole("button").nth(1)).toHaveAttribute("aria-current", "step");
    await expect(page.getByRole("heading", { level: 2 })).toHaveText(de.run.rule);
    await page.getByRole("button", { name: de.run.list }).click();
    await expect(page.locator(".run-list")).toBeVisible();
    await page.goBack();
    await page.getByRole("button", { name: de.run.resume }).click();
    await expect(page.getByRole("combobox")).toHaveValue("B");
    await expect(page.locator("output")).toHaveText(de.accept);
    await page.getByRole("button", { name: de.run.reset }).click();
    await expect(page.getByRole("button", { name: de.run.live })).toBeVisible();
    await page.goForward();
    await expect(page.locator("output")).toHaveCount(0);
    await page.getByRole("button", { name: de.run.live }).click();
    await expect(page.getByRole("combobox")).toHaveValue("A");
    await expect(page.locator("output")).toHaveCount(0);
    await page.goBack();
    await expect(page.getByRole("button", { name: de.run.resume })).toBeVisible();
    expect(requests).toEqual(["/api/demos", "/api/uc-001/completed",
      `/api/uc-001/completed/${descriptor.runId}`, "/api/uc-001/completed"]);
  });
}

for (const width of [390, 1366, 1440, 1920]) {
  test(`guide at ${width}: role, language and live selection survive the technical panel`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 900 });
    await page.route("**/api/demos", route => route.fulfill({ json: entries }));
    await page.goto("/tests/browser/index.html");
    await page.locator(".entry").first().click();
    for (const lang of ["de", "fr", "it", "en"] as const) {
      await chooseLanguage(page, lang);
      const t = messages[lang];
      await expect(page.getByRole("list", { name: t.guide.flow }).getByRole("listitem")).toHaveCount(3);
      await expect(page.locator(".comparison")).toContainText(t.guide.today);
      await expect(page.locator(".comparison")).toContainText(t.guide.proposed);
      await expect(page.locator(".mode-intro")).not.toContainText("Azure");
      for (const role of ["hospital", "insurer"] as const) {
        await page.locator(".perspectives button").nth(role === "hospital" ? 0 : 1).click();
        const opener = page.getByRole("button", { name: t.guide.architecture });
        await opener.press("Enter");
        const panel = page.getByRole("dialog", { name: t.guide.architecture });
        await expect(panel).toContainText(t[role]);
        await expect(panel).toContainText("Document Intelligence");
        await expect(panel.locator(".components .node")).toHaveCount(5);
        await expect(panel.locator(".components .exchange")).toHaveCount(4);
        await expect(panel.locator(".components")).toContainText(t.guide.client);
        await expect(panel.locator(".exchange").first()).toHaveAccessibleName(`Microsoft Entra ID ${t.guide.to} Azure Container Apps: ${t.guide.role}`);
        await panel.getByRole("button", { name: t.guide.enlarge }).click();
        await expect(panel).toHaveAttribute("data-large", "true");
        await panel.getByRole("button", { name: t.guide.shrink }).click();
        await expect.poll(() => panel.locator("img").first().evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
        if (lang === "de" || lang === "fr") {
          await checkScreen(page, info, `${lang}-${role}-architecture`);
        }
        await page.keyboard.press("Escape");
        await expect(opener).toBeFocused();
        if (lang === "de" || lang === "fr") await checkScreen(page, info, `${lang}-${role}-intro`);
      }
    }
    await page.getByRole("button", { name: messages.en.run.live }).click();
    await page.getByRole("combobox").selectOption("B");
    await page.locator(".architecture").click();
    await page.getByRole("button", { name: messages.en.guide.close }).click();
    await expect(page.getByRole("combobox")).toHaveValue("B");
  });
}

test("incompatible or missing example stays separate; retry supports a single perspective", async ({ page }) => {
  const cycle = structuredClone(example);
  cycle.variants.de.hospital.check.sources[0]!.step = "draft";
  cycle.variants.de.hospital.draft.sources[0]!.step = "check";
  const responses = [
    { status: 404 },
    { json: { ...example, schemaVersion: 2 } },
    { json: cycle },
    { json: { ...example, variants: { ...example.variants, it: { hospital: {} } } } },
    { json: example },
  ];
  await page.route("**/api/demos", (route) => route.fulfill({ json: entries }));
  await page.route("**/api/uc-002/completed", (route) => route.fulfill({ json: { runs: [descriptor] } }));
  await page.route("**/api/uc-002/completed/*", (route) => route.fulfill(responses.shift()!));
  await page.goto("/tests/browser/index.html");
  await page.getByRole("listitem").last().locator(".entry").click();
  await page.getByRole("button", { name: messages.de.run.explore }).click();
  await page.locator(".run-list button").click();
  for (let i = 0; i < 4; i++) {
    await expect(page.getByRole("alert")).toContainText(messages.de.run.error);
    await expect(page.getByRole("combobox")).toHaveCount(0);
    await page.getByRole("button", { name: messages.de.retry }).click();
  }
  await expect(page.getByRole("navigation")).toBeVisible();
  await expect(page.getByRole("button", { name: messages.de.run.reset })).toHaveCount(0);
  await page.getByRole("button", { name: messages.de.run.list }).click();
  await page.getByRole("button", { name: messages.de.run.back }).click();
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await expect(page.getByText(messages.de.run.label)).toHaveCount(0);
});

test("a live failure needs an explicit switch; sign-out clears both modes", async ({ page }) => {
  const t = messages.de;
  let examples = 0;
  await page.route("**/api/demos", (route) => route.fulfill({ json: entries }));
  await page.route("**/api/uc-001/cases/B/analyse", (route) => route.fulfill({ status: 503 }));
  await page.route("**/api/uc-001/completed", (route) => route.fulfill({ json: { runs: [descriptor] } }));
  await page.route("**/api/uc-001/completed/*", (route) => {
    examples++;
    return route.fulfill({ json: example });
  });
  await page.route("**/.auth/logout", (route) => route.fulfill({ body: "Signed out" }));
  async function openLive() {
    await page.goto("/tests/browser/index.html");
    await page.getByRole("listitem").first().getByRole("button").click();
    await expect(page.getByRole("navigation")).toHaveCount(0);
    await page.getByRole("button", { name: t.run.live }).click();
  }
  await openLive();
  await page.getByRole("combobox").selectOption("B");
  await page.getByRole("button", { name: t.accept }).click();
  await page.getByRole("button", { name: t.run.ai }).click();
  await expect(page.getByRole("alert")).toHaveText(t.unavailable);
  await expect(page.getByText(t.run.current)).toBeVisible();
  expect(examples).toBe(0);
  await page.getByRole("button", { name: t.run.back }).click();
  await page.getByRole("button", { name: t.run.explore }).click();
  await page.locator(".run-list button").click();
  await expect(page.getByRole("navigation")).toBeVisible();
  await page.getByRole("button", { name: t.run.signOut }).click();
  await expect(page).toHaveURL(/\/\.auth\/logout$/);
  await openLive();
  await expect(page.getByRole("combobox")).toHaveValue("A");
  await expect(page.locator("output")).toHaveCount(0);
  expect(examples).toBe(1);
});

test("an expired completed run request discards the workspace and restarts sign-in", async ({ page }) => {
  await page.route("**/api/demos", (route) => route.fulfill({ json: entries }));
  await page.route("**/api/uc-001/completed", (route) => route.fulfill({ status: 401 }));
  await page.route("**/.auth/login/**", (route) => route.fulfill({ body: "Sign in" }));
  await page.goto("/tests/browser/index.html");
  await page.getByRole("listitem").first().getByRole("button").click();
  await page.getByRole("button", { name: messages.de.run.explore }).click();
  await expect(page).toHaveURL(/\/\.auth\/login\/aad\?/);
});

test("denied access is not an empty catalog", async ({ page }) => {
  await page.route("**/api/demos", (route) => route.fulfill({ status: 403 }));
  await page.goto("/");
  await expect(page.getByText(messages.de.forbidden)).toBeVisible();
  await expect(page.getByText(messages.de.empty)).toHaveCount(0);
});

test("two runs of one scenario keep distinct IDs and reject mismatched detail", async ({ page }) => {
  const sameMinute = ["first", "second"].map(runId => ({
    ...descriptor, runId, generatedAt: "2026-12-23T12:05:00+01:00",
  }));
  await page.route("**/api/demos", route => route.fulfill({ json: entries }));
  await page.route("**/api/uc-001/completed", route => route.fulfill({ json: { runs: sameMinute } }));
  await page.route("**/api/uc-001/completed/second", route =>
    route.fulfill({ json: { ...example, ...sameMinute[0] } }));
  await page.goto("/tests/browser/index.html");
  await page.locator(".entry").first().click();
  await page.getByRole("button", { name: messages.de.run.explore }).click();
  await expect(page.locator(".run-list button")).toHaveCount(2);
  await page.getByRole("button", { name: /12:05.*second/ }).click();
  await expect(page.getByRole("alert")).toContainText(messages.de.run.error);
  await expect(page.getByRole("navigation")).toHaveCount(0);
});

test("expired session navigates to sign-in instead of rendering a login response", async ({ page }) => {
  await page.route("**/api/demos", (route) => route.fulfill({ status: 401 }));
  await page.route("**/.auth/login/**", (route) => route.fulfill({ body: "Sign in" }));
  await page.goto("/");
  await expect(page).toHaveURL(/\/\.auth\/login\/aad\?/);
});

test("a platform login redirect starts a new sign-in instead of retrying the catalog", async ({ page }) => {
  await page.route("**/api/demos", (route) => route.fulfill({
    status: 302, headers: { Location: "/.auth/login/aad" },
  }));
  await page.route("**/.auth/login/**", (route) => route.fulfill({ body: "Sign in" }));
  await page.goto("/");
  await expect(page).toHaveURL(/\/\.auth\/login\/aad\?/);
});

test("the production registry never publishes test workspaces or unmapped entries", async ({ page }) => {
  await page.route("**/api/demos", (route) => route.fulfill({ json: entries }));
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText(messages.de.error);
  await expect(page.getByRole("listitem")).toHaveCount(0);
});
