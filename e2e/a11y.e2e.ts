import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { getProjects } from "../src/lib/content";

// Every built page, both themes. Project pages come from content/, so new ones are tested automatically.
const pages = ["/", ...getProjects().map((p) => `/work/${p.slug}/`)];

for (const path of pages) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${path} has no WCAG 2.2 AA violations (${colorScheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations).toEqual([]);
    });
  }
}

test("pages work without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.locator("#work a").first().click();
  await expect(page).toHaveURL(/\/work\/.+\/$/);
  await context.close();
});
