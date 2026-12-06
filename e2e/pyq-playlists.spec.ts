import { expect, test } from "@playwright/test";

test("starts a class-filtered playlist and marks an episode watched", async ({ page }) => {
  await page.route("https://www.youtube-nocookie.com/**", (route) => route.fulfill({ body: "Player fixture" }));
  await page.goto("/lectures?class=nmms#playlists");
  const hub = page.locator("#playlists");
  await expect(hub.getByLabel("इयत्ता / परीक्षा")).toHaveValue("nmms");
  await hub.getByRole("link", { name: /NMMS practice playlist/ }).click();
  await expect(page).toHaveURL(/\/lectures\/playlist\/PLacademy$/);
  await page.getByRole("button", { name: /NMMS Fractions/ }).click();
  await expect(page.locator("iframe")).toHaveAttribute("src", /embed\/aaaaaaaaaaa/);
  await page.getByRole("checkbox", { name: /NMMS Fractions/ }).check();
  await expect(page.getByRole("checkbox", { name: /NMMS Fractions/ })).toBeChecked();
});

test("filters papers, marks a question for review, and prints the answer key", async ({ page }) => {
  await page.addInitScript(() => {
    window.print = () => { document.body.dataset.printed = "yes"; };
  });
  await page.goto("/pyq?class=nmms");
  await expect(page).toHaveURL(/\/online-test\?class=nmms#previous-year-papers$/);
  await expect(page.getByRole("heading", { name: "ऑनलाइन सराव परीक्षा", exact: true })).toBeVisible();
  await expect(page.getByLabel("इयत्ता / परीक्षा")).toHaveValue("nmms");
  await page.getByLabel("वर्ष").selectOption("2024");
  await expect(page.getByRole("link", { name: "सराव सोडवा" })).toHaveCount(0);
  await page.getByLabel("वर्ष").selectOption("2025");
  await page.getByRole("link", { name: "सराव सोडवा" }).click();
  await page.getByRole("button", { name: "सराव सुरू करा" }).click();
  await page.getByRole("button", { name: "पुनरावलोकनासाठी चिन्हांकित करा" }).click();
  await expect(page.getByRole("button", { name: /प्रश्न 1.*पुनरावलोकन/ })).toBeVisible();
  await page.getByRole("radio", { name: "4", exact: true }).check();
  await page.getByRole("button", { name: "परीक्षा जमा करा" }).click();
  await expect(page.getByText(/अचूकता 100%/)).toBeVisible();
  await page.getByRole("link", { name: "उत्तरतालिका PDF" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-printed", "yes");
  await expect(page.locator(".pyq-print")).toContainText("दोन अधिक दोन म्हणजे चार.");
  const pdf = await page.pdf({ preferCSSPageSize: true });
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
});
