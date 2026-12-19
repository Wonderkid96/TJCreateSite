import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FAQS, PROJECTS, SERVICE_PAGES, type ServicePage } from "@/lib/content";
import { projectAttribution, stillImage } from "@/lib/portfolio";
import { CONTACT_EMAIL, ORG_ID, PERSON_ID, SITE_NAME, SITE_URL, WEBSITE_ID } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

function getPage(slug: string) {
  const page = SERVICE_PAGES.find((item) => item.slug === slug);
  if (!page) notFound();
  return page;
}

const pageUrl = (page: ServicePage) => `${SITE_URL}/services/${page.slug}`;
const pageProjects = (page: ServicePage) =>
  page.projects.flatMap((slug) => PROJECTS.filter((project) => project.slug === slug));
const pageFaqs = (page: ServicePage) =>
  page.faqs.flatMap((question) => FAQS.filter((faq) => faq.question === question));
// The site-wide share image: these pages have no artwork of their own.
const SHARE_IMAGE = { url: `${SITE_URL}/opengraph-image.jpg`, width: 1200, height: 630, alt: "TJCreate" };

export function generateStaticParams() {
  return SERVICE_PAGES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getPage(slug);
  const url = pageUrl(page);
  return {
    title: page.pageTitle,
    description: page.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title: `${page.pageTitle} · TJCreate`,
      description: page.summary,
      url,
      siteName: SITE_NAME,
      locale: "en_GB",
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${page.pageTitle} · TJCreate`,
      description: page.summary,
      images: [SHARE_IMAGE],
    },
  };
}

/**
 * Breadcrumb, the page, and the service itself, offered by the
 * ProfessionalService node the root layout declares and linked to the
 * projects that show it, so each service page strengthens the same entity.
 */
function structuredData(page: ServicePage) {
  const url = pageUrl(page);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/#services` },
          { "@type": "ListItem", position: 3, name: page.name, item: url },
        ],
      },
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: `${page.pageTitle} · TJCreate`,
        description: page.summary,
        inLanguage: "en-GB",
        isPartOf: { "@id": WEBSITE_ID },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#service` },
        author: { "@id": PERSON_ID },
        publisher: { "@id": ORG_ID },
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: page.name,
        serviceType: page.serviceType,
        description: page.summary,
        url,
        provider: { "@id": ORG_ID },
        areaServed: [{ "@type": "Country", name: "United Kingdom" }, { "@type": "Place", name: "Worldwide" }],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: page.name,
          itemListElement: page.items.map((item) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: item },
          })),
        },
        subjectOf: pageProjects(page).map((project) => ({ "@id": `${SITE_URL}/projects/${project.slug}` })),
      },
    ],
  };
}

export default async function ServicePageRoute({ params }: Props) {
  const { slug } = await params;
  const page = getPage(slug);
  const projects = pageProjects(page);
  const faqs = pageFaqs(page);
  const others = SERVICE_PAGES.filter((other) => other !== page);
  const enquiryUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Project enquiry: ${page.name}`)}`;

  return (
    <main id="main" className="project-detail bg-paper text-ink">
      {/* Plain <script>, as on project pages: the schema has to be in the
          served HTML on the first pass. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(page)) }}
      />
      <section data-no-reveal aria-labelledby="service-title">
        <Link href="/#services" className="inline-block font-mono text-xs uppercase tracking-widest underline underline-offset-4">
          Back to services
        </Link>

        <h1 id="service-title" className="section-heading mt-8">
          {page.name}<span className="text-accent">.</span>
        </h1>

        <div className="mt-8 max-w-2xl space-y-5 text-base leading-relaxed md:text-lg">
          {page.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {page.slug === "lyric-videos" && (
            <p>
              <a href="https://lyrisync.com/after-effects" className="underline underline-offset-4">
                LyriSync, lyric timing for After Effects
              </a>
            </p>
          )}
        </div>

        <h2 className="mt-12 font-mono text-xs uppercase tracking-widest text-muted">What I make</h2>
        <ul className="mt-4 flex max-w-2xl flex-wrap gap-x-8 gap-y-2 font-mono text-xs uppercase tracking-[0.2em]">
          {page.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h2 className="mt-12 font-mono text-xs uppercase tracking-widest text-muted">Selected work</h2>
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6">
          {projects.map((project) => {
            // The square still the home grid shows: a video tile's poster first.
            const still = project.videoPoster ?? stillImage(project);
            return (
              <li key={project.slug}>
                <Link href={`/projects/${project.slug}`} className="group block" aria-labelledby={`work-${project.slug}`}>
                  <div className="relative aspect-square overflow-hidden rounded-[2px]" style={{ background: project.bg ?? "#0a0a0a" }}>
                    {still && (
                      <Image
                        src={still}
                        alt={project.alt ?? project.title}
                        fill
                        sizes="(max-width: 767px) 50vw, 33vw"
                        className="object-cover transition-transform duration-[900ms] ease-[var(--ease)] group-hover:scale-[1.04]"
                        style={{ objectPosition: project.focal }}
                      />
                    )}
                  </div>
                  <p id={`work-${project.slug}`} className="mt-3 font-display text-lg leading-tight group-hover:text-accent md:text-xl">{project.title}</p>
                </Link>
                <p className="mt-1 text-sm text-ink/70">{projectAttribution(project).value}</p>
                {project.cardCaption && (
                  <p className="mt-2 text-sm leading-relaxed text-ink/80">{project.cardCaption}</p>
                )}
              </li>
            );
          })}
        </ul>

        {faqs.length > 0 && (
          <>
            <h2 className="mt-12 font-mono text-xs uppercase tracking-widest text-muted">Questions</h2>
            <dl className="mt-4 max-w-2xl space-y-6">
              {faqs.map((faq) => (
                <div key={faq.question}>
                  <dt className="font-display text-lg leading-tight md:text-xl">{faq.question}</dt>
                  <dd className="mt-2 text-base leading-relaxed text-ink/80">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </>
        )}

        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6">
          <a href={enquiryUrl} className="inline-block underline underline-offset-4">
            Enquire about a project
          </a>
          <Link href="/work/all" className="inline-block underline underline-offset-4">
            All work
          </Link>
        </div>

        <nav aria-label="Other services" className="mt-8">
          <h2 className="font-mono text-xs uppercase tracking-widest text-muted">Other services</h2>
          <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
            {others.map((other) => (
              <li key={other.slug}>
                <Link href={`/services/${other.slug}`} className="inline-block underline underline-offset-4">
                  {other.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </main>
  );
}
