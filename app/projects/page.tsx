import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { ArchiveHeader } from "@/components/shared/archive-header";
import { AnimatedSection } from "@/fx/animated-section";
import {
  OG_IMAGE,
  PROJECTS_META,
  SITE_NAME,
  projectsCollectionJsonLd,
  serializeJsonLd,
} from "@/lib/seo";
import { ProjectsList } from "./ProjectsList";

const { title, description } = PROJECTS_META;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projects" },
  openGraph: {
    type: "website",
    url: "/projects",
    siteName: SITE_NAME,
    title,
    description,
    locale: "en_US",
    alternateLocale: ["fa_IR"],
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [OG_IMAGE],
  },
};

export default function ProjectsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(projectsCollectionJsonLd()),
        }}
      />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <AnimatedSection burstScale={0.5}>
            <ArchiveHeader section="projects" />
          </AnimatedSection>
          <div className="mt-6 rounded-lg bg-card p-4 text-card-foreground ring-1 ring-foreground/10 sm:p-6">
            <ProjectsList />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
