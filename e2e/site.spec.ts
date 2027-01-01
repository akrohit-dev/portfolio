import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { education, projects, siteConfig, skills } from "../data/resume";

const sections = ["About", "Skills", "Projects", "Education", "Contact"];
const live = (page: Page) => page.locator('[data-model="live"]');

/**
 * Runs the live models even without a graphics chip, as on CI, where the page would show pictures.
 * Everything works as usual except that nothing is painted, because that takes seconds per frame.
 */
async function withModels(page: Page) {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype;
    const getParameter = gl.getParameter;
    gl.getParameter = function (name: number) {
      const value = getParameter.call(this, name);
      if (typeof value !== "string" || !/swiftshader|llvmpipe/i.test(value)) return value;
      gl.drawArrays = gl.drawElements = gl.drawArraysInstanced = gl.drawElementsInstanced = () => {};
      return "Graphics chip";
    };
  });
}

/** Brings every part of the page on screen once, as a reader would. */
async function readThrough(page: Page) {
  for (const id of ["skills", "nanofluid", "wire-rope", "education", "contact"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
  }
}

/** Collects everything the browser reports as an error. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  return errors;
}

test("shows the main content without errors", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/AK\s*Rohit/);
  for (const { title } of projects) await expect(page.getByRole("heading", { name: title })).toBeAttached();
  for (const { degree } of education) await expect(page.getByRole("heading", { name: degree })).toBeAttached();
  await readThrough(page);
  expect(errors).toEqual([]);
});

test("every 3D model starts without errors", async ({ page }) => {
  test.slow(); // three cold starts, without a graphics chip on CI
  const errors = watchErrors(page);
  await withModels(page);
  await page.goto("/");
  const models = page.locator("[data-model]");
  await expect(models).toHaveCount(3);
  for (const model of await models.all()) {
    await model.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(model).toHaveAttribute("data-model", "live", { timeout: 25_000 });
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
  await withModels(page);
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

test("a finger swipe that starts on a slider scrolls the page and leaves the slider alone", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch only");
  await withModels(page);
  await page.goto("/");
  const slider = page.getByRole("slider", { name: "Add alumina" });
  await slider.waitFor({ timeout: 20_000 });
  await slider.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(500);
  const box = (await slider.boundingBox())!;
  const start = await page.evaluate(() => window.scrollY);
  const touch = await page.context().newCDPSession(page);
  const point = (y: number) => [{ x: box.x - 60, y: box.y + 10 - y }];
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: point(0) });
  for (let y = 15; y <= 240; y += 15) await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: point(y) });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(start + 100);
  await expect(slider).toHaveAttribute("aria-valuenow", "70");
});

test("choosing which gear to hold changes the ratio", async ({ page, isMobile }) => {
  test.skip(isMobile, "wide screens only");
  await withModels(page);
  await page.goto("/");
  await page.getByRole("link", { name: "About", exact: true }).click();
  const control = page.getByRole("group", { name: "Gear to hold still" });
  await expect(control).toContainText("3.5 : 1");
  await control.getByRole("button", { name: "Carrier" }).click();
  await expect(control).toContainText("2.5 : 1, and the output reverses");
  await control.getByRole("button", { name: "Sun" }).click();
  await expect(control).toContainText("1.4 : 1");
});

test("the model sliders work from the keyboard", async ({ page }) => {
  await withModels(page);
  await page.goto("/");
  const heat = page.getByRole("slider", { name: "Heat the steel" });
  await heat.focus();
  await page.keyboard.press("End");
  await expect(heat).toHaveAttribute("aria-valuetext", "950 °C, orange");
  const alumina = page.getByRole("slider", { name: "Add alumina" });
  await alumina.focus();
  await page.keyboard.press("Home");
  await expect(alumina).toHaveAttribute("aria-valuetext", "base fluid only");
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

for (const path of ["/", "/resume"]) {
  test(`nothing overflows sideways on ${path}`, async ({ page, isMobile }) => {
    if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    const overflow = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      return [...document.querySelectorAll("main h1, main h2, main h3, main p, main a, main li, main dd, main button")]
        .filter((e) => e.getBoundingClientRect().right > width + 1)
        .map((e) => e.textContent?.slice(0, 40));
    });
    expect(overflow).toEqual([]);
  });

  test(`${path} meets accessibility rules`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // judge the finished state, not mid-fade
    await page.goto(path);
    const found: string[] = [];
    // Each section has its own colours, so check with each one current
    for (const id of path === "/" ? ["home", "about", "skills", "projects", "education", "contact"] : ["main"]) {
      await page.evaluate((id) => document.getElementById(id)!.scrollIntoView(), id);
      if (path === "/") await expect(page.locator("html")).toHaveAttribute("data-section", id);
      await page.waitForTimeout(400); // text colours finish changing
      const scope = id === "home" || id === "about" ? "#main > section:first-child" : `#${id}`;
      const { violations } = await new AxeBuilder({ page }).include(scope).analyze();
      found.push(...violations.map((v) => `${id}: ${v.id} ${v.nodes.map((n) => n.target).join(" ")}`));
    }
    expect(found).toEqual([]);
  });
}

for (const [width, height] of [[320, 640], [375, 667], [844, 390], [1280, 620]]) {
  test(`intro text fits at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    // The intro is pinned, so anything past the screen edge could never be scrolled to
    const outside = await page.locator(".intro-text > div").evaluateAll((blocks) =>
      (blocks as HTMLElement[])
        .filter((b) => b.offsetTop < 0 || b.offsetTop + b.offsetHeight > b.parentElement!.clientHeight)
        .map((b) => b.textContent)
    );
    expect(outside).toEqual([]);
  });
}

test("contact links and share metadata are correct", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator(`main a[href="mailto:${siteConfig.email}"]`)).toBeAttached();
  await expect(page.locator(`main a[href="${siteConfig.linkedin.url}"]`)).toBeAttached();
  await expect(page.locator(`main a[href="${siteConfig.github.url}"]`)).toBeAttached();

  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect((await request.get(new URL(image!).pathname)).ok()).toBe(true);
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/resume");
  expect(await (await request.get("/robots.txt")).text()).toContain("/sitemap.xml");

  const card = await request.get("/contact.vcf");
  expect(card.headers()["content-type"]).toContain("text/vcard");
  expect(await card.text()).toContain(siteConfig.email);
});

test("the resume lists everything and prints on one page", async ({ page, isMobile }) => {
  await page.goto("/resume");
  for (const text of [...education.map((e) => e.degree), ...projects.map((p) => p.title), ...Object.keys(skills)]) {
    await expect(page.getByText(text, { exact: true })).toBeVisible();
  }
  if (isMobile) return;
  const pdf = (await page.pdf({ format: "A4", margin: { top: "15mm", bottom: "15mm", left: "15mm", right: "15mm" } })).toString("latin1");
  expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
});

test("sharing the resume shows its own title and the picture", async ({ page, request }) => {
  await page.goto("/resume");
  const meta = (name: string) => page.locator(`meta[property="${name}"], meta[name="${name}"]`).first().getAttribute("content");
  for (const site of ["og", "twitter"]) {
    expect(await meta(`${site}:title`)).toBe(`Resume | ${siteConfig.name}`);
    expect((await request.get(new URL((await meta(`${site}:image`))!).pathname)).ok()).toBe(true);
  }
});

test("every menu entry can be reached on a phone held sideways", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const resume = page.getByRole("dialog").getByRole("link", { name: "Resume" });
  await page.waitForTimeout(1000); // the menu slides in
  await page.mouse.move(600, 200);
  await page.mouse.wheel(0, 600);
  await expect(resume).toBeInViewport({ ratio: 1 });
  await resume.click();
  await expect(page).toHaveURL(/\/resume$/);
});

test("the name stays within its column on a large monitor", async ({ page, isMobile }) => {
  test.skip(isMobile, "large screens only");
  await page.setViewportSize({ width: 2560, height: 1440 });
  await page.goto("/");
  const size = await page.getByRole("heading", { level: 1 }).evaluate((h) => parseFloat(getComputedStyle(h).fontSize));
  expect(size).toBeLessThanOrEqual(152);
});

test("security headers are set", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("default-src 'self'");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["strict-transport-security"]).toContain("max-age=");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test.describe("when something is missing", () => {
  test("everything is readable without JavaScript", async ({ browser, baseURL }) => {
    const page = await (await browser.newContext({ baseURL, javaScriptEnabled: false })).newPage();
    await page.goto("/");
    for (const text of ["I enjoy taking a part", projects[1].role, education[2].degree, siteConfig.email]) {
      const block = page.locator("main").getByText(text).first();
      await expect(block).toBeVisible();
      const opacity = await block.evaluate((e) => {
        let value = 1;
        for (let at: Element | null = e; at; at = at.parentElement) value *= Number(getComputedStyle(at).opacity);
        return value;
      });
      expect(opacity).toBe(1);
    }
    await page.context().close();
  });

  for (const missing of ["WebGL", "a graphics chip"]) {
    test(`pictures stand in for the 3D models without ${missing}`, async ({ page }) => {
      await page.addInitScript((missing) => {
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
          if (missing === "WebGL" && type.startsWith("webgl")) return null;
          return Reflect.apply(getContext, this, [type, ...rest]);
        } as typeof getContext;
        if (missing === "WebGL") return;
        const getParameter = WebGL2RenderingContext.prototype.getParameter;
        WebGL2RenderingContext.prototype.getParameter = function (name: number) {
          return name === 0x9246 ? "ANGLE (Google, Vulkan (SwiftShader Device))" : getParameter.call(this, name);
        };
      }, missing);
      await page.goto("/");
      await readThrough(page);
      await expect(page.locator('[data-model="still"]')).toHaveCount(3);
      await expect(page.locator("canvas")).toHaveCount(0);
      const loaded = await page.locator("[data-model] img").evaluateAll((images) => images.every((i) => (i as HTMLImageElement).naturalWidth > 0));
      expect(loaded).toBe(true);
      await expect(page.getByRole("slider")).toHaveCount(0); // nothing for them to move
    });
  }

  test("the page survives a 3D model that fails to download", async ({ page }) => {
    let blocked = 0;
    await withModels(page);
    await page.route("**/_next/static/chunks/*.js", async (route) => {
      const response = await route.fetch();
      if (!(await response.text()).includes("WebGLRenderer")) return route.fulfill({ response });
      blocked++;
      return route.abort();
    });
    await page.goto("/");
    await expect.poll(() => blocked).toBeGreaterThan(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(live(page)).toHaveCount(0);
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await expect(page.getByRole("heading", { name: "Contact" })).toBeVisible();
    await page.unrouteAll({ behavior: "wait" }); // a download still being checked would fail the test
  });

  test("the About text appears even if later downloads fail", async ({ page, request }) => {
    const html = await (await request.get("/")).text();
    let blocked = 0;
    await page.route("**/_next/static/chunks/**/*.js", (route) => {
      if (html.includes(new URL(route.request().url()).pathname)) return route.continue();
      blocked++;
      return route.abort();
    });
    await page.goto("/");
    await expect.poll(() => blocked).toBeGreaterThan(0);
    const about = page.getByText("I enjoy taking a part");
    await expect(about).toBeHidden();
    await page.evaluate(() => document.getElementById("about")!.scrollIntoView({ block: "end" }));
    await expect(about).toBeVisible();
    await expect(page.locator(".intro-about")).toHaveCSS("opacity", "1");
  });

  test("a model comes back after the graphics chip drops it", async ({ page }) => {
    test.slow(); // two cold starts, without a graphics chip on CI
    await withModels(page);
    await page.goto("/");
    const model = page.locator("[data-model]").first();
    await expect(model).toHaveAttribute("data-model", "live", { timeout: 20_000 });
    const label = page.getByText("Sun gear");
    await expect(label).toBeVisible();
    await model.locator("canvas").evaluate((canvas) =>
      (canvas as HTMLCanvasElement).getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext()
    );
    await expect(model).toHaveAttribute("data-model", "still");
    await expect(label).toBeHidden(); // it would point at nothing beside the still
    await expect(model).toHaveAttribute("data-model", "live", { timeout: 20_000 });
  });

  test("works with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#contact");
    await expect(page.getByRole("link", { name: siteConfig.email })).toBeInViewport();
  });
});

test("no phone number is published", async ({ request }) => {
  for (const path of ["/", "/resume", "/contact.vcf"]) {
    expect(await (await request.get(path)).text()).not.toMatch(/tel:|TEL;|telephone|\+91/);
  }
});
