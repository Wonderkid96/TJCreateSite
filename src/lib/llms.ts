import { CLIENTS_WITH_LOGOS, FAQS, OWN_PRODUCTS, PROJECTS, SERVICE_PAGES } from "@/lib/content";
import { projectAttribution } from "@/lib/portfolio";
import { BEHANCE_URL, CONTACT_EMAIL, INSTAGRAM_URL, LINKEDIN_URL, SITE_URL } from "@/lib/site";

// /llms.txt and /llms-full.txt (llmstxt.org): plain-text summaries for AI
// assistants. Built from the same content as the pages, so neither can
// describe work the site does not show. The short file groups
// selected project summaries by service; the full file carries complete write-ups,
// for an assistant that wants the detail without crawling every page.

const INTRO =
  "Freelance graphic and motion designer in Lincoln, UK, working remotely for brands, artists, labels, agencies and tech companies. Campaign artwork, posters and packaging; lyric videos, release animations, Spotify Canvas loops, logo animations, launch films and social content; 3D product renders, packshots and product animation in Blender.";

const PROFILE =
  `Toby Johnson has been designing for over eight years, including two years full-time in-house at Marathon Music Group (November 2023 to January 2026). Software: After Effects, Photoshop, Illustrator, Premiere Pro, Blender and Figma. Contact: ${CONTACT_EMAIL}. Scope, timeline and fees are agreed in writing before work starts; no prices are published.`;

// Choose distinct examples for each buyer need. Each slug also belongs to
// the corresponding service page's project list.
const GUIDE_PROJECTS: Record<string, string[]> = {
  "motion-design": ["shipaton-2026", "carousel-square"],
  "lyric-videos": ["liar-liar", "jb-wrong-places", "baraka-loop"],
  "graphic-design": ["together-we-stand", "jgrrey", "offcut"],
  "3d-product-rendering": ["twelfth-man", "headphone-animation", "health-plus"],
};

function textResponse(lines: string[]) {
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}

export function buildLlmsText({ full }: { full: boolean }) {
  if (!full) {
    return textResponse([
      "# TJCreate (Toby Johnson)",
      "",
      "> Freelance graphic and motion designer in Lincoln, UK, making campaign artwork, launch films, music visuals and 3D product content for brands, artists, labels and agencies.",
      "",
      "Toby has over eight years of design experience, including two years in-house at Marathon Music Group. He works remotely in After Effects, Photoshop, Illustrator, Premiere Pro, Blender and Figma.",
      "",
      ...SERVICE_PAGES.flatMap((page) => [
        `## ${page.name}`,
        "",
        `- [${page.pageTitle}](${SITE_URL}/services/${page.slug}): ${page.summary}`,
        ...(GUIDE_PROJECTS[page.slug] ?? []).map((slug) => {
          const project = PROJECTS.find((item) => item.slug === slug);
          if (!project || !page.projects.includes(slug)) throw new Error(`Invalid guide project: ${slug}`);
          return `- [${project.title}](${SITE_URL}/projects/${project.slug}): ${project.summary ?? project.blurb}`;
        }),
        "",
      ]),
      "## Contact",
      "",
      `- [Contact](${SITE_URL}/#contact): ${CONTACT_EMAIL}`,
      "",
      "## Optional",
      "",
      `- [Full portfolio text](${SITE_URL}/llms-full.txt): every project, complete write-ups and further links.`,
      "",
    ]);
  }

  const clients = CLIENTS_WITH_LOGOS.filter((client) => client.name !== "LyriSync").map((client) => client.name);
  const lines = [
    "# TJCreate (Toby Johnson): full portfolio",
    "",
    `> ${INTRO}`,
    "",
    PROFILE,
    "",
    "## Services",
    "",
    ...SERVICE_PAGES.flatMap((page) => [
      `### [${page.pageTitle}](${SITE_URL}/services/${page.slug})`,
      "",
      page.summary,
      "",
      ...page.intro.flatMap((paragraph) => [paragraph, ""]),
      `Includes: ${page.items.join(", ")}.`,
      "",
      ...page.projects.map((slug) => {
        const project = PROJECTS.find((item) => item.slug === slug);
        if (!project) throw new Error(`Unknown service project: ${slug}`);
        return `- [${project.title}](${SITE_URL}/projects/${slug})`;
      }),
      "",
    ]),
    "",
    "## Work",
    "",
    ...PROJECTS.flatMap((project) => {
      const attribution = projectAttribution(project);
      return [
        `### [${project.title}](${SITE_URL}/projects/${project.slug})`,
        "",
        `${attribution.label}: ${attribution.value}. Year: ${project.year}. Discipline: ${project.category}.${
          project.tools ? ` Tools: ${project.tools.join(", ")}.` : ""
      }`,
        "",
        project.blurb,
        "",
      ];
    }),
    "## Clients and collaborators",
    "",
    `- [Clients](${SITE_URL}/#clients): ${clients.join(", ")}. The RevenueCat, Replit and JetBrains work was delivered through Klutch Studio.`,
    "",
    "## Questions",
    "",
    ...FAQS.map((faq) => `- ${faq.question} ${faq.answer}`),
    "",
    "## Also built",
    "",
    ...OWN_PRODUCTS.flatMap((product) => [
      `- [${product.name}](${product.url}): ${product.blurb}`,
      // The same deep links the page shows, so an assistant can cite the
      // page that answers the question rather than only the product's home.
      ...(product.deepLinks ?? []).map((link) => `  - [${link.label}](${link.url})`),
    ]),
    "",
    "## Optional",
    "",
    `- [About Toby](${SITE_URL}/#about)`,
    `- [Contact](${SITE_URL}/#contact): ${CONTACT_EMAIL}`,
    `- [LinkedIn](${LINKEDIN_URL})`,
    `- [Instagram](${INSTAGRAM_URL})`,
    `- [Behance](${BEHANCE_URL})`,
    "",
  ];

  return textResponse(lines);
}
