"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { PROJECTS, type Project } from "@/lib/content";
import { FEATURED_SLUGS } from "@/lib/portfolio";
import ProjectTile from "./ProjectTile";

// The modal only ever appears after a click, so its chunk (and everything it
// pulls in) stays out of the initial bundle. ssr:false is safe: it renders
// into a portal and contributes nothing to the server HTML.
const ProjectModal = dynamic(() => import("./ProjectModal"), { ssr: false });

// Per-tile parallax strength (px) for the inner media layer.
const PARALLAX = [10, 14, 18, 8, 15, 16, 7, 13, 18];

/**
 * Selected work pairs unobscured imagery with client and discipline captions.
 * Each tile opens the project modal, or an
 * external link when it has one. No scroll pinning: plain vertical scroll.
 */
export default function WorkGallery({ archive = false }: { archive?: boolean }) {
  const [filter, setFilter] = useState(archive ? "All work" : "Selected");
  const visibleProjects = filter === "Selected"
    ? FEATURED_SLUGS.flatMap((slug) => PROJECTS.filter((project) => project.slug === slug))
    : PROJECTS.filter((project) =>
    filter === "All work" || (filter === "Graphic"
      ? ["Graphic", "Identity", "Print", "Music"].includes(project.category)
      : project.category === filter)
  );
  const [active, setActive] = useState<Project | null>(null);
  // Latches true on first open and stays true: the dynamic modal only starts
  // downloading then, but must stay mounted afterwards so AnimatePresence can
  // run its exit animation when `active` goes back to null.
  const [modalWanted, setModalWanted] = useState(false);

  const open = (p: Project) => {
    if (p.externalUrl) {
      window.open(p.externalUrl, "_blank", "noopener,noreferrer");
    } else {
      setModalWanted(true);
      setActive(p);
    }
  };

  return (
    <>
      <section
        id="work"
        aria-label={archive ? "All work" : "Selected work"}
        className="relative bg-paper py-24 md:py-32"
      >
        <div className="work-heading px-6 md:px-10">
          {archive
            ? <h1 className="section-heading">All work<span className="text-accent">.</span></h1>
            : <h2 className="section-heading">Selected work<span className="text-accent">.</span></h2>}
          <p className="work-intro">Brand, campaign, motion and 3D.</p>
        </div>
        <div className="work-controls px-6 md:px-10">
          <div role="group" aria-label="Filter work" className="work-filters">
            {(archive ? ["All work", "Selected", "Graphic", "Motion", "3D"] : ["Selected", "Graphic", "Motion", "3D"]).map((label) => (
              <button key={label} type="button" aria-pressed={filter === label}
                onClick={() => setFilter(label)}>{label}</button>
            ))}
          </div>
          <p role="status" aria-live="polite" className="work-count font-mono">
            {visibleProjects.length} projects
          </p>
        </div>
        <div className="work-grid px-6 md:px-10">
          {visibleProjects.map((p, i) => (
            <div key={p.slug} className="work-cell">
              <ProjectTile
                project={p}
                parallaxStrength={PARALLAX[i % PARALLAX.length]}
                onOpen={() => open(p)}
              />
              {/* Case-study copy, server-rendered. The visual home for the
                  blurb is the modal, which mounts client-side after a click —
                  invisible to crawlers. This sibling (outside the tile button,
                  so it never bloats the button's accessible name) puts the
                  copy in the served HTML for search engines and for AT users
                  browsing the grid. The tile's caption carries the link to the
                  project page. */}
              <p className="sr-only">{p.blurb}</p>
            </div>
          ))}
        </div>
        {!archive && <div className="mt-10 px-6 md:px-10">
          <Link href="/work/all" className="inline-block font-mono text-sm underline underline-offset-4">
            View all {PROJECTS.length} projects
          </Link>
        </div>}
      </section>

      {modalWanted && (
        <ProjectModal project={active} onClose={() => setActive(null)} />
      )}
    </>
  );
}
