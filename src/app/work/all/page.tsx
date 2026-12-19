import type { Metadata } from "next";
import Link from "next/link";
import WorkGallery from "@/components/WorkGallery";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const title = "All work";
const description = "Browse Toby Johnson’s graphic design, motion graphics and 3D portfolio, including launch films, lyric videos, campaign artwork and product animation.";
const url = `${SITE_URL}/work/all`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", locale: "en_GB", siteName: SITE_NAME, title: `${title} · TJCreate`, description, url },
  twitter: { card: "summary_large_image", title: `${title} · TJCreate`, description },
};

export default function WorkIndex() {
  return (
    <main id="main" className="bg-paper text-ink">
      <WorkGallery archive />
      <Link href="/#work" className="mb-16 inline-block px-6 underline underline-offset-4 md:px-10">
        Back to selected work
      </Link>
    </main>
  );
}
