import { expect, test } from "@playwright/test";
import { education, projects, siteConfig } from "../data/resume";

const sections = ["About", "Skills", "Projects", "Education", "Contact"];

test("shows the main content without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/AK\s*Rohit/);
  for (const { title } of projects) await expect(page.getByRole("heading", { name: title })).toBeAttached();
  for (const { degree } of education) await expect(page.getByRole("heading", { name: degree })).toBeAttached();

  // Scroll through once so every 3D model loads
  for (const id of ["nanofluid", "wire-rope", "contact"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
  }
  expect(errors).toEqual([]);
});

test("navigation reaches every section", async ({ page, isMobile }) => {
  await page.goto("/");
  for (const name of sections) {
    if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("link", { name, exact: true }).first().click();
    await expect(page.locator("html")).toHaveAttribute("data-section", name.toLowerCase());
  }
});

test("a finger swipe over the 3D model scrolls the page", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch only");
  await page.goto("/");
  await page.locator("canvas").first().waitFor();
  const touch = await page.context().newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd", y?: number) =>
    touch.send("Input.dispatchTouchEvent", { type, touchPoints: y === undefined ? [] : [{ x: 200, y }] });
  await send("touchStart", 350);
  for (let y = 340; y >= 100; y -= 20) await send("touchMove", y);
  await send("touchEnd");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
});

test("in-page links all have a target", async ({ page }) => {
  await page.goto("/");
  const broken = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links.map((a) => a.getAttribute("href")!).filter((href) => !document.querySelector(href))
    );
  expect(broken).toEqual([]);
});

test("nothing overflows sideways", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const overflow = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    return [...document.querySelectorAll("main h1, main h2, main h3, main p, main a, main li, main dd")]
      .filter((e) => e.getBoundingClientRect().right > width + 1)
      .map((e) => e.textContent?.slice(0, 40));
  });
  expect(overflow).toEqual([]);
});

for (const [width, height] of [[320, 640], [375, 667], [844, 390], [1280, 620]]) {
  test(`intro text fits at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    // The intro is pinned, so anything past the screen edge could never be scrolled to
    const outside = await page.locator("#about ~ div .pointer-events-auto").evaluateAll((blocks) =>
      (blocks as HTMLElement[])
        .filter((b) => b.offsetTop < 0 || b.offsetTop + b.offsetHeight > b.parentElement!.clientHeight)
        .map((b) => b.textContent)
    );
    expect(outside).toEqual([]);
  });
}

test("contact links and share metadata are correct", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator(`a[href="mailto:${siteConfig.email}"]`)).toBeAttached();
  await expect(page.locator(`a[href="${siteConfig.linkedin.url}"]`)).toBeAttached();
  await expect(page.locator(`a[href="${siteConfig.github.url}"]`)).toBeAttached();

  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect((await request.get(new URL(image!).pathname)).ok()).toBe(true);
  expect((await request.get("/sitemap.xml")).ok()).toBe(true);
  expect(await (await request.get("/robots.txt")).text()).toContain("/sitemap.xml");
});

test("works with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#contact");
  await expect(page.getByRole("link", { name: siteConfig.email })).toBeInViewport();
});
