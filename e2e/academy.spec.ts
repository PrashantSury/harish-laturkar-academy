import { expect, test } from "@playwright/test";
import { content } from "../src/data/content";
import { lectureCopy } from "../src/data/lecture-copy";
import { liveCopy } from "../src/data/live-copy";
import { resourceCopy } from "../src/data/resource-copy";
import fixtures from "./fixtures.json";

test.beforeEach(async ({ page }) => {
  await page.route("https://i.ytimg.com/**", (route) => route.fulfill({ status: 204 }));
  await page.route("https://www.youtube-nocookie.com/**", (route) => route.fulfill({ body: "Embedded video fixture" }));
});

test("Sprint 1: navigates all public sections and switches the homepage language", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "mr");
  await expect(page.getByRole("article")).toHaveCount(4);
  await page.getByRole("button", { name: content.mr.switchLanguage }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(content.en.headline);

  for (const path of ["/lectures", "/study-material", "/online-test", "/live-classes", "/#home"]) {
    await page.locator("header nav:visible").getByRole("link").and(page.locator(`a[href="${path}"]`)).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
});

test("Sprint 1: 375 × 812 mobile menu and Marathi pages fit without overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const drawer = page.locator("#mobile-navigation");
  await expect(drawer).toBeHidden();
  await page.getByRole("button", { name: content.mr.openMenu }).click();
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(page.getByRole("button", { name: content.mr.openMenu })).toBeFocused();
  await page.getByRole("button", { name: content.mr.openMenu }).click();
  await drawer.locator('a[href="/lectures"]').click();
  await expect(page).toHaveURL(/\/lectures$/);
  await expect(drawer).toBeHidden();

  for (const path of ["/", "/lectures", "/study-material", "/online-test", "/live-classes"]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", "mr");
    await expect(page.getByRole("link", { name: content.mr.whatsapp, exact: true }).and(page.locator("a.fixed"))).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(375);
  }
});

test("Sprint 2: filters an ISR lecture and opens its watch page", async ({ page }) => {
  await page.goto("/lectures");
  await page.getByRole("searchbox").fill("fractions");
  await page.getByRole("button", { name: lectureCopy.mr.exams.nmms }).click();
  await page.getByRole("button", { name: lectureCopy.mr.subjects.math }).click();
  await page.getByRole("link", { name: new RegExp(fixtures.video.title) }).click();
  await expect(page).toHaveURL(new RegExp(`/lectures/${fixtures.video.id}$`));
  await expect(page.locator("iframe")).toHaveAttribute("src", new RegExp(`youtube-nocookie.com/embed/${fixtures.video.id}.*rel=0`));
  await expect(page.getByRole("link", { name: lectureCopy.mr.notes })).toHaveAttribute("href", "https://academy.example.test/fractions.pdf");
});

test("Sprint 3: filters the PDF vault, then completes a quiz with a scored review", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/study-material");
  await page.getByRole("button", { name: "इयत्ता ४ थी" }).click();
  await expect(page.getByRole("link", { name: /Class 4 question paper/ })).toHaveAttribute("href", fixtures.materials[0].file_url);
  await expect(page.getByText("NMMS answer key")).toBeHidden();

  await page.goto("/online-test");
  await page.getByRole("button", { name: resourceCopy.mr.start }).click();
  await expect(page.getByRole("timer")).toHaveText(/^(1:00|0:5\d)$/);
  await page.getByRole("radio", { name: "4", exact: true }).check();
  await page.getByRole("button", { name: resourceCopy.mr.next }).click();
  await page.getByRole("radio", { name: "5", exact: true }).check();
  await page.getByRole("button", { name: resourceCopy.mr.finish }).click();
  await expect(page.getByText(resourceCopy.mr.score(1, 2))).toBeVisible();
  await expect(page.getByText(fixtures.quiz.questions_json.questions[1].explanation.mr)).toBeVisible();
});

test("Sprint 3: sends signed-out visitors to teacher login", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByRole("heading", { name: "Teacher sign-in" })).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
});

test("Sprint 4: submits a mobile enrollment and intercepts the WhatsApp handoff", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route("https://wa.me/**", (route) => route.fulfill({ body: "WhatsApp handoff captured" }));
  await page.goto("/live-classes");
  await expect(page.getByText(fixtures.batch.timing)).toBeVisible();
  await expect(page.getByText(fixtures.batch.syllabus_mr)).toBeVisible();
  await page.getByRole("button", { name: liveCopy.mr.enroll }).click();
  const modal = page.getByRole("dialog");
  await expect(modal.getByLabel(liveCopy.mr.name)).toBeFocused();
  await modal.getByLabel(liveCopy.mr.name).fill("Test Student");
  await modal.getByLabel(liveCopy.mr.standard).selectOption("8");
  await modal.getByLabel(liveCopy.mr.district).fill("Latur");
  await modal.getByLabel(liveCopy.mr.phone).fill("12345");
  await modal.getByRole("button", { name: liveCopy.mr.submit }).click();
  await expect(modal.getByRole("alert")).toContainText(liveCopy.mr.invalid);
  await modal.getByLabel(liveCopy.mr.phone).fill("9123456789");
  await modal.getByRole("button", { name: liveCopy.mr.submit }).click();
  await expect(page.getByText("WhatsApp handoff captured")).toBeVisible();
  const handoff = new URL(page.url());
  expect(handoff.origin + handoff.pathname).toBe("https://wa.me/917666632210");
  expect(handoff.searchParams.get("text")).toBe(liveCopy.mr.confirm(fixtures.batch.batch_name, 8));
});

test("Sprint 4: serves production metadata, social image, robots and sitemap", async ({ request, page }) => {
  await page.goto("/live-classes");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://academy.example.test/live-classes");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /NMMS Maharashtra/);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/lectures/" + fixtures.video.id);
  expect(sitemap).toContain("https://academy.example.test/live-classes");
  expect(sitemap).not.toContain("/admin");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");
  expect((await request.get("/opengraph-image")).headers()["content-type"]).toContain("image/png");
});

test("switches the mobile theme and keeps it across pages and reloads", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "फिकट रंगसंगती" });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(10, 10, 10)");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(252, 250, 247)");

  await page.getByRole("button", { name: content.mr.openMenu }).click();
  await page.locator('#mobile-navigation a[href="/lectures"]').click();
  await expect(page).toHaveURL(/\/lectures$/);
  await expect(page.getByRole("searchbox")).toHaveCSS("background-color", "rgb(252, 250, 247)");
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  await toggle.click();
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(10, 10, 10)");
});

test("opens a bilingual syllabus from a course card and applies lecture filters", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("article").first().getByRole("link", { name: content.mr.viewSyllabus }).click();
  await expect(page).toHaveURL(/\/syllabus\?exam=nmms$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("२०२६–२७");
  await page.getByRole("button", { name: content.mr.switchLanguage }).click();
  await expect(page.getByRole("heading", { name: "Exam pattern", exact: true })).toBeVisible();
  const mathematics = page.locator("details").filter({ has: page.locator("summary").getByText("Mathematics", { exact: true }) });
  await mathematics.locator("summary").click();
  await expect(mathematics.getByText("Rational and irrational numbers")).toBeVisible();
  await expect(mathematics.getByRole("link", { name: "Enquire for Batch" })).toHaveAttribute("href", /wa\.me\/917666632210\?text=.*Maharashtra/);
  await mathematics.getByRole("link", { name: "Watch Topic Lectures" }).click();
  await expect(page).toHaveURL(/\/lectures\?subject=math&exam=nmms$/);
  await expect(page.getByRole("button", { name: lectureCopy.en.exams.nmms })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: lectureCopy.en.subjects.math })).toHaveAttribute("aria-pressed", "true");
});
