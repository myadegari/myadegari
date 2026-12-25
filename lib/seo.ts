import { content } from "@/lib/content";
import type { ProjectItem } from "@/lib/types";

export const SITE_URL = "https://www.mehyad.ir";
export const SITE_NAME = "Mohammadmehdi Yadegarifard";
export const SITE_TITLE = `${SITE_NAME} | Portfolio`;
export const SITE_DESCRIPTION =
  "Front-end developer with full-stack delivery experience: React, Next.js, TypeScript, design systems, and RTL/i18n interfaces.";

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const OG_IMAGE = "/og-v2.png";

export const PROJECTS_META = {
  title: "Projects | Mohammadmehdi Yadegarifard",
  description:
    "Browse software, web, and research projects by Mohammadmehdi Yadegarifard — Next.js, React, TypeScript, Python, design systems, and RTL interfaces.",
};
export const CERTIFICATES_META = {
  title: "Certificates | Mohammadmehdi Yadegarifard",
  description:
    "Professional certifications of Mohammadmehdi Yadegarifard in software engineering, machine learning, and AI from Google, Meta, Anthropic, IBM, and more.",
};

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

/** JSON for a `<script type="application/ld+json">` tag, safe against `</script>`. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

const profile = content.en.profile;

export const personNode = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: profile.name,
  alternateName: content.fa.profile.name,
  url: SITE_URL,
  image: {
    "@type": "ImageObject",
    url: absoluteUrl("/profile.png"),
    width: 515,
    height: 649,
  },
  jobTitle: "Front-End Developer",
  description: profile.about,
  email: profile.email,
  sameAs: [profile.linkedin, profile.github],
  knowsAbout: Array.from(new Set(profile.skills.flatMap((group) => group.items))),
  knowsLanguage: ["Persian", "English"],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Tehran",
    addressCountry: "IR",
  },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "University of Tehran" },
    { "@type": "CollegeOrUniversity", name: "Shahid Bahonar University of Kerman" },
  ],
};

export const websiteNode = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE_URL,
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  inLanguage: ["en", "fa"],
  publisher: { "@id": PERSON_ID },
};

export function breadcrumbNode(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Most recent project commit date, used as the site's content date. */
export function latestContentDate(): string {
  const dates = content.en.projects
    .map((project) => project.lastCommitISO)
    .filter((date): date is string => Boolean(date))
    .sort();
  return dates[dates.length - 1] ?? new Date().toISOString().slice(0, 10);
}

export function projectJsonLd(project: ProjectItem) {
  const url = absoluteUrl(`/projects/${project.slug}`);
  const repo = project.repo ?? project.repos?.[0]?.href;
  const gallery = project.gallery ?? [];
  const keywords = (project.techStack?.length ? project.techStack : project.tags).join(", ");

  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
        { name: project.title, path: `/projects/${project.slug}` },
      ]),
      {
        "@type": "SoftwareSourceCode",
        "@id": `${url}#project`,
        name: project.title,
        description: project.description,
        url,
        creator: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        keywords,
        inLanguage: "en",
        ...(project.lastCommitISO ? { dateModified: project.lastCommitISO } : {}),
        ...(repo ? { codeRepository: repo } : {}),
        ...(gallery.length ? { image: gallery.map((src) => absoluteUrl(src)) } : {}),
      },
    ],
  };
}

export function projectsCollectionJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
      ]),
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/projects#page`,
        name: PROJECTS_META.title,
        description: PROJECTS_META.description,
        url: absoluteUrl("/projects"),
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": PERSON_ID },
        inLanguage: "en",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: content.en.projects.map((project, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: absoluteUrl(`/projects/${project.slug}`),
            name: project.title,
          })),
        },
      },
    ],
  };
}

export function certificatesCollectionJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Certificates", path: "/certificates" },
      ]),
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/certificates#page`,
        name: CERTIFICATES_META.title,
        description: CERTIFICATES_META.description,
        url: absoluteUrl("/certificates"),
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": PERSON_ID },
        inLanguage: "en",
      },
    ],
  };
}
