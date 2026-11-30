import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { getProjects } from "../src/lib/content";

const dynamicReady = (page: Page) =>
  expect(page.locator("html")).toHaveAttribute("data-view", "dynamic");

// Every built page and view, both themes. Project pages come from content/, so new ones are tested automatically.
const pages: {
  name: string;
  path: string;
  ready?: (page: Page) => Promise<void>;
}[] = [
  { name: "home, static view", path: "/?mode=static" },
  { name: "home, interactive view", path: "/", ready: dynamicReady },
  ...getProjects().map((p) => ({ name: p.slug, path: `/work/${p.slug}/` })),
];

for (const { name, path, ready } of pages) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${name} has no WCAG 2.2 AA violations (${colorScheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      await ready?.(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations).toEqual([]);
    });
  }
}

test("images load, with no broken files", async ({ page }) => {
  for (const path of [
    "/?mode=static",
    ...getProjects().map((p) => `/work/${p.slug}/`),
  ]) {
    await page.goto(path);
    for (const img of await page.locator("main img").all()) {
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(
          () =>
            img.evaluate(
              (el: HTMLImageElement) => el.complete && el.naturalWidth,
            ),
          {
            message: `${path} ${await img.getAttribute("src")}`,
          },
        )
        .toBeGreaterThan(0);
    }
  }
});

test("pages work without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Interactive view" }),
  ).toHaveCount(0);
  await page.locator("#work a").first().click();
  await expect(page).toHaveURL(/\/work\/.+\/$/);
  await context.close();
});

test.describe("view toggle", () => {
  test("switches views without a page reload and keeps focus", async ({
    page,
  }) => {
    await page.goto("/");
    await dynamicReady(page);
    await page.evaluate(
      () => ((window as unknown as { marker: number }).marker = 1),
    );

    const toggle = page.getByRole("button", { name: "Interactive view" });
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await toggle.click();
    await expect(page.locator("html")).not.toHaveAttribute("data-view");
    await expect(page.locator("#work")).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(toggle).toBeFocused();

    await toggle.press("Enter");
    await dynamicReady(page);
    expect(
      await page.evaluate(
        () => (window as unknown as { marker?: number }).marker,
      ),
    ).toBe(1);
  });

  test("remembers the choice after reload", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Interactive view" }).click();
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Interactive view" }),
    ).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#work")).toBeVisible();
  });

  test("reduced motion starts in the static view", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Interactive view" }),
    ).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("html")).not.toHaveAttribute("data-view");
  });
});
