import { expect, test } from "@playwright/test";
import { PROJECTS, SERVICE_PAGES } from "../src/lib/content";
import { CONTACT_EMAIL, SITE_URL } from "../src/lib/site";

test("short guide directs buyers to services and matching examples", async ({ request }) => {
  const response = await request.get("/llms.txt");
  expect(response.status()).toBe(200);
  const text = await response.text();
  for (const page of SERVICE_PAGES) {
    expect(text).toContain(`## ${page.name}`);
    expect(text).toContain(`- [${page.pageTitle}](${SITE_URL}/services/${page.slug})`);
  }
  for (const slug of ["shipaton-2026", "carousel-square", "liar-liar", "jb-wrong-places", "baraka-loop", "together-we-stand", "jgrrey", "offcut", "twelfth-man", "headphone-animation", "health-plus"]) {
    expect(text).toContain(`${SITE_URL}/projects/${slug}`);
  }
  expect(text).toContain(CONTACT_EMAIL);
  expect(text).toContain("/llms-full.txt");
});

test("full guide retains write-ups, service detail and attribution", async ({ request }) => {
  const response = await request.get("/llms-full.txt");
  expect(response.status()).toBe(200);
  const text = await response.text();
  for (const project of PROJECTS) {
    expect(text).toContain(project.blurb);
  }
  for (const page of SERVICE_PAGES) {
    for (const paragraph of page.intro) expect(text).toContain(paragraph);
  }
  expect(text).toContain("Project type: Self-initiated");
  expect(text).toContain("Project type: Personal project");
  expect(text).toContain("Client / collaborator: RevenueCat via Klutch Studio");
  expect(text).toContain(CONTACT_EMAIL);
});
