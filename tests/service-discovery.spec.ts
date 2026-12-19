import { expect, test } from "@playwright/test";

test("project pages link to the relevant service and retain enquiry", async ({ page }) => {
  const cases = [
    ["liar-liar", "lyric-videos", "Explore lyric videos"],
    ["jb-wrong-places", "lyric-videos", "Explore lyric videos"],
    ["falling-on-sky", "lyric-videos", "Explore lyric videos"],
    ["heart-motion", "motion-design", "Explore motion design"],
    ["baraka-loop", "lyric-videos", "Explore lyric videos"],
    ["headphone-animation", "3d-product-rendering", "Explore 3D product rendering"],
    ["shipaton-2026", "motion-design", "Explore motion design"],
  ];
  for (const [project, service, label] of cases) {
    await page.goto(`/projects/${project}`);
    await expect(page.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", `/services/${service}`);
    await expect(page.getByRole("link", { name: "Enquire about a project" })).toHaveAttribute("href", /^mailto:/);
  }
});

test("service work cards expose project evidence without repeating link names", async ({ page }) => {
  await page.goto("/services/lyric-videos");
  await expect(page.getByRole("link", { name: "LyriSync, lyric timing for After Effects" })).toHaveAttribute("href", "https://lyrisync.com/after-effects");
  const link = page.getByRole("link", { name: "Wrong Places", exact: true });
  await expect(link).toHaveAttribute("href", "/projects/jb-wrong-places");
  const card = link.locator("..");
  await expect(card).toContainText("Joshua Baraka");
  await expect(card).toContainText("A rotating lighter with fading lyrics");
  await expect(page.getByRole("heading", { name: "Selected work" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Enquire about a project" })).toHaveAttribute("href", /^mailto:/);
});

test("covered service panels leave the keyboard navigation order", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Desktop animated service panels");
  await page.goto("/");
  const services = page.locator("#services");
  await expect.poll(() => services.evaluate((section) => section.clientHeight / window.innerHeight)).toBeCloseTo(2.5, 1);
  const motion = services.locator('a[href="/services/lyric-videos"]');
  const product = services.locator('a[href="/services/3d-product-rendering"]');
  const canFocus = (link: typeof motion) => link.evaluate((node) => {
    node.focus({ preventScroll: true });
    return document.activeElement === node;
  });
  async function showPanel(progress: number) {
    await services.evaluate((section, fraction) => {
      window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top
        + fraction * (section.clientHeight - window.innerHeight), behavior: "instant" });
    }, progress);
  }
  await showPanel(0.5);
  await expect.poll(() => canFocus(motion)).toBe(true);
  await showPanel(0.85);
  await expect.poll(() => canFocus(product)).toBe(true);
  expect(await canFocus(motion)).toBe(false);
});

test("gallery titles and agency credits are readable with the artwork", async ({ page }) => {
  await page.goto("/#work");
  const tile = page.locator(".work-cell").filter({ has: page.getByRole("link", { name: "Shipaton 2026", exact: true }) });
  const credit = tile.locator(".project-client");
  await expect(credit).toHaveText("RevenueCat via Klutch Studio");
  await expect(tile.locator("h3")).toHaveCSS("opacity", "1");
  await expect(credit).toHaveCSS("opacity", "1");
  expect(await credit.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});
