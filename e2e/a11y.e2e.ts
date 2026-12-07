import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { getProjects } from "../src/lib/content";

const dynamicReady = (page: Page) =>
  expect(page.locator("html")).toHaveAttribute("data-view", "dynamic");

// The loader shows once per session; most tests start after it, like a returning visitor.
const skipLoader = (page: Page) =>
  page.addInitScript(() => {
    try {
      sessionStorage.setItem("loaded", "1");
    } catch {}
  });

// Every built page and view, both themes. Project pages come from content/, so new ones are tested automatically.
const pages: {
  name: string;
  path: string;
  ready?: (page: Page) => Promise<void>;
}[] = [
  { name: "home, static view", path: "./?mode=static" },
  { name: "home, interactive view", path: "./", ready: dynamicReady },
  ...getProjects().map((p) => ({ name: p.slug, path: `./work/${p.slug}/` })),
  { name: "404", path: "./no-such-page/" },
];

for (const { name, path, ready } of pages) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${name} has no WCAG 2.2 AA violations (${colorScheme})`, async ({
      page,
    }) => {
      await skipLoader(page);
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
  await skipLoader(page);
  for (const path of [
    "./?mode=static",
    ...getProjects().map((p) => `./work/${p.slug}/`),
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
          { message: `${path} ${await img.getAttribute("src")}` },
        )
        .toBeGreaterThan(0);
    }
  }
});

test("pages work without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".loader")).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Interactive view" }),
  ).toHaveCount(0);

  // The sun menu is a native <details>: it opens with no script.
  await page.locator("#sun").click();
  await expect(
    page
      .getByRole("navigation", { name: "Site" })
      .getByRole("link", { name: /Work/ }),
  ).toBeVisible();
  await page.locator("#sun").click();

  await page.locator("#work li a").first().click();
  await expect(page).toHaveURL(/\/work\/.+\/$/);
  await context.close();
});

test.describe("view toggle", () => {
  test.beforeEach(({ page }) => skipLoader(page));

  test("switches views without a page reload and keeps focus", async ({
    page,
  }) => {
    await page.goto("./");
    await dynamicReady(page);
    await page.evaluate(
      () => ((window as unknown as { marker: number }).marker = 1),
    );

    const toggle = page.getByRole("button", { name: "Interactive view" });
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await toggle.click();
    await expect(page.locator("html")).not.toHaveAttribute("data-view");
    await expect(page.locator(".faller")).toHaveCount(0);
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
    await page.goto("./");
    await page.getByRole("button", { name: "Interactive view" }).click();
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Interactive view" }),
    ).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#work")).toBeVisible();
  });

  test("reduced motion keeps the interactive view, but no loader and no fall", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    await expect(
      page.getByRole("button", { name: "Interactive view" }),
    ).toHaveAttribute("aria-pressed", "true");
    await dynamicReady(page);
    await expect(page.locator("html")).not.toHaveClass(/falling/);
    await expect(page.locator("#phaethon-rest img")).toBeVisible();
    await expect(page.locator(".loader")).toBeHidden();
  });
});

test("loader: shows once per session, Esc skips it, the sun lands in the menu", async ({
  page,
}) => {
  await page.goto("./");
  const loader = page.locator(".loader");
  await expect(loader).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(loader).toHaveAttribute("data-done", "");
  await expect(page.locator("#sun")).toHaveCSS("opacity", "1");
  await page.reload();
  await expect(loader).toBeHidden();
});

test("Phaethon falls as you scroll, in the interactive view only", async ({
  page,
}) => {
  await skipLoader(page);
  await page.goto("./");
  await dynamicReady(page);
  const faller = page.locator(".faller");
  await expect(page.locator("html")).toHaveClass(/falling/);
  const before = await faller.evaluate((el) => el.style.transform);
  await page.mouse.wheel(0, 1500);
  await expect
    .poll(() => faller.evaluate((el) => el.style.transform))
    .not.toBe(before);

  await page.goto("./?mode=static");
  await expect(page.locator(".faller")).toHaveCount(0);
  await expect(page.locator("#phaethon-rest img")).toBeVisible();
});

test("sun menu: opens, Esc closes and returns focus, links close it", async ({
  page,
}) => {
  await skipLoader(page);
  await page.goto("./");
  const sun = page.locator("#sun");
  const nav = page.getByRole("navigation", { name: "Site" });
  await sun.focus();
  await page.keyboard.press("Enter");
  await expect(nav.getByRole("link", { name: /Work/ })).toBeFocused();
  // Nothing hidden behind the panel can take focus.
  for (const sel of ["header > div", "main", "footer"])
    await expect(page.locator(sel).first()).toHaveJSProperty("inert", true);
  await page.keyboard.press("Escape");
  await expect(page.locator("footer")).toHaveJSProperty("inert", false);
  await expect(nav).toBeHidden();
  await expect(sun).toBeFocused();

  await sun.click();
  await nav.getByRole("link", { name: /Contact/ }).click();
  await expect(nav).toBeHidden();
  await expect(page).toHaveURL(/#contact$/);
});

test("theme toggle cycles Auto, Light, Dark and is remembered", async ({
  page,
}) => {
  await skipLoader(page);
  await page.goto("./");
  const html = page.locator("html");
  const btn = page.getByRole("button", { name: /^Theme:/ });
  await expect(btn).toHaveAccessibleName("Theme: Auto");
  await btn.click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await btn.click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await btn.click();
  await expect(html).not.toHaveAttribute("data-theme");
});

test("case study: chapter rail jumps to a chapter and marks it current", async ({
  page,
}) => {
  const [first] = getProjects();
  await page.goto(`./work/${first.slug}/`);
  const rail = page.getByRole("navigation", { name: "Chapters" });
  const link = rail.getByRole("link", { name: /Measured Outcome/ });
  await link.click();
  await expect(page).toHaveURL(/#measured-outcome$/);
  await expect(link).toHaveAttribute("aria-current", "location");
  await expect(page.getByText("Next case study")).toBeVisible();
});

test("hero shows live Kuala Lumpur time, and only the location without JS", async ({
  page,
  browser,
}) => {
  await skipLoader(page);
  await page.goto("./");
  const hero = page.locator("#hero");
  await expect(hero.getByText("Kuala Lumpur, Malaysia")).toBeVisible();
  await expect(hero.locator("time .sr-only")).toHaveText(/^\d{2}:\d{2}$/);
  await expect(hero.locator("time")).toContainText("GMT+8");
  await expect(hero.getByText(/Sun's up|Under the stars/)).toBeVisible();

  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const noJs = await ctx.newPage();
  await noJs.goto("./");
  await expect(
    noJs.locator("#hero").getByText("Kuala Lumpur, Malaysia"),
  ).toBeVisible();
  await expect(noJs.locator("#hero time")).toHaveCount(0);
  await ctx.close();
});

test("interactive view: smooth scroll and springs switch on, and fully off in the static view", async ({
  page,
}) => {
  await skipLoader(page);
  await page.goto("./");
  await dynamicReady(page);
  const html = page.locator("html");
  await expect(html).toHaveClass(/lenis/); // enhance chunk loaded and running
  await expect(page.locator(".altimeter")).toBeVisible();

  const card = page.locator("#work li > a").first();
  await card.scrollIntoViewIfNeeded();
  await card.hover({ position: { x: 20, y: 20 } });
  await expect
    .poll(() => card.evaluate((el) => el.style.transform))
    .toContain("rotate");

  await page.getByRole("button", { name: "Interactive view" }).click();
  await expect(html).not.toHaveClass(/lenis/);
  await expect(html).not.toHaveClass(/sky-gl/);
  await expect(page.locator(".altimeter")).toHaveCount(0);
  expect(await card.evaluate((el) => el.style.transform)).toBe("");
});

test("the right strip is kept clear only while Phaethon can fall", async ({
  page,
}) => {
  await skipLoader(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  const padRight = () =>
    page.locator("#work").evaluate((el) => getComputedStyle(el).paddingRight);

  // Static view: content takes the full width.
  await page.goto("./?mode=static");
  const full = parseFloat(await padRight());
  expect(full).toBeLessThan(100);

  // Interactive view: the strip is reserved before paint (no reflow when effects load).
  // (?mode= is remembered, so the switch back is explicit too.)
  await page.goto("./?mode=dynamic");
  await expect(page.locator("html")).toHaveClass(/fall-room/);
  expect(parseFloat(await padRight())).toBeGreaterThan(300);

  // Switching to the static view gives the width back.
  await page.getByRole("button", { name: "Interactive view" }).click();
  await expect.poll(async () => parseFloat(await padRight())).toBe(full);
});

test("loader: the headline is hidden while it runs and rises as the sun lands", async ({
  page,
}) => {
  await page.goto("./");
  const title = page.locator("#hero-title");
  await expect(page.locator(".loader")).toBeVisible();
  await expect(title).toHaveCSS("opacity", "0");
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).toHaveClass(/landing/);
  await expect(title).toHaveCSS("opacity", "1");
});

test("cards prefetch and open case studies with no failed requests", async ({
  page,
}) => {
  await skipLoader(page);
  const failed: string[] = [];
  page.on("response", (r) => {
    if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
  });
  await page.goto("./?mode=static");
  for (const card of await page.locator("#work li > a").all()) {
    await card.scrollIntoViewIfNeeded();
    await card.hover();
  }
  await page.waitForLoadState("networkidle");
  await page.locator("#work li > a").first().click();
  await expect(page).toHaveURL(/\/work\//);
  await page.waitForLoadState("networkidle");
  expect(failed).toEqual([]);
});

test("case studies never reserve the fall's strip", async ({ page }) => {
  await skipLoader(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`./work/${getProjects()[0].slug}/`);
  await expect(page.locator("html")).not.toHaveClass(/fall-room/);
});

test("sitemap lists the home page and every case study, all reachable", async ({
  request,
}) => {
  const xml = await (await request.get("./sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(urls).toHaveLength(1 + getProjects().length);
  // Live URLs point at github.io; check the same paths on the local server.
  for (const u of urls) {
    const { pathname } = new URL(u);
    expect((await request.get(pathname)).status(), pathname).toBe(200);
  }
});

test("?mode= is remembered, then removed from the address bar", async ({
  page,
}) => {
  await skipLoader(page);
  await page.goto("./?mode=static#about");
  await expect(page).toHaveURL(/\/#about$/);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Interactive view" }),
  ).toHaveAttribute("aria-pressed", "false");
});

test("everything works when browser storage throws (Safari private mode)", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    for (const k of ["localStorage", "sessionStorage"])
      Object.defineProperty(window, k, {
        get() {
          throw new DOMException("denied", "SecurityError");
        },
      });
  });
  await page.goto("./");
  const html = page.locator("html");
  await expect(html).toHaveClass(/no-loader/);
  const theme = page.getByRole("button", { name: /^Theme:/ });
  await theme.click();
  await expect(html).toHaveAttribute("data-theme", "light");
  const view = page.getByRole("button", { name: "Interactive view" });
  await view.click();
  await expect(view).toHaveAttribute("aria-pressed", "false");
  expect(errors).toEqual([]);
});

test("split-flap clock: only the changed digit flips, on the minute", async ({
  page,
}) => {
  await skipLoader(page);
  await page.clock.install({ time: new Date("2026-06-01T01:04:58Z") }); // 09:04:58 in KL
  await page.goto("./");
  const time = page.locator("#hero time");
  await expect(time.locator(".sr-only")).toHaveText("09:04");
  const first = await time.locator(".flap").first().elementHandle();
  await page.clock.runFor(3000);
  await expect(time.locator(".sr-only")).toHaveText("09:05");
  await expect(time.locator(".flap").last()).toHaveText("5");
  // The unchanged hour digit is the same element: it did not flip.
  expect(
    await first!.evaluate((el) => el === document.querySelector("#hero .flap")),
  ).toBe(true);
});

test("hidden tab: the sun sets in the title and favicon, and both come back", async ({
  page,
}) => {
  await skipLoader(page);
  await page.goto("./");
  const title = await page.title();
  const icon = page.locator('link[rel~="icon"]').first();
  const href = await icon.getAttribute("href");
  const setHidden = (hidden: boolean) =>
    page.evaluate((hidden) => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        get: () => hidden,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  await setHidden(true);
  await expect(page).toHaveTitle("The sun is setting…");
  await expect(icon).toHaveAttribute("href", /^data:image\/svg\+xml/);
  await setHidden(false);
  await expect(page).toHaveTitle(title);
  expect(await icon.evaluate((l: HTMLLinkElement) => l.href)).toContain(
    href!.replace(/^\.?\//, ""),
  );
});

test("email: not in the page source; the chip flips to the address on click", async ({
  page,
  request,
}) => {
  const { email } = (await import("../src/lib/content")).getProfile();
  for (const path of ["./", "./index.txt"])
    expect(await (await request.get(path)).text()).not.toContain(email);

  await skipLoader(page);
  await page.goto("./?mode=static");
  const chip = page.getByRole("button", { name: /^Email/ });
  await chip.click();
  const link = page.getByRole("link", { name: email });
  await expect(link).toHaveAttribute("href", `mailto:${email}`);
  await expect(link).toBeFocused();
  await expect(page.getByRole("button", { name: "Copy" })).toBeVisible();
});
