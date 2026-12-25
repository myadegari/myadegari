import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { content } from "@/lib/content";
import { getProjectSlugs } from "@/lib/projects";
import { OG_IMAGE, SITE_NAME, projectJsonLd, serializeJsonLd } from "@/lib/seo";
import { ProjectDetail } from "./ProjectDetail";

export function generateStaticParams() {
  const slugs = new Set([
    ...getProjectSlugs(),
    ...content.fa.projects.map((project) => project.slug),
  ]);
  return Array.from(slugs).map((slug) => ({ slug }));
}

function findProject(slug: string) {
  return (
    content.en.projects.find((p) => p.slug === slug) ??
    content.fa.projects.find((p) => p.slug === slug)
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) return { title: "Project not found" };

  // The first gallery screenshot is the best preview of the project; without
  // one, fall back to the site-wide card so the preview still has an image.
  const cover = project.gallery?.[0];

  return {
    title: `${project.title} | Mohammadmehdi Yadegarifard`,
    description: project.description,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      type: "article",
      url: `/projects/${slug}`,
      siteName: SITE_NAME,
      title: project.title,
      description: project.description,
      images: cover
        ? [{ url: cover, alt: `${project.title} screenshot` }]
        : [{ url: OG_IMAGE, width: 1200, height: 630, alt: project.title }],
    },
    twitter: {
      card: cover ? "summary_large_image" : "summary",
      title: project.title,
      description: project.description,
      images: cover ? [cover] : [OG_IMAGE],
    },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) notFound();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(projectJsonLd(project)) }}
      />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <ProjectDetail slug={slug} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
