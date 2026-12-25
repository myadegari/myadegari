import type { MetadataRoute } from "next";
import { content } from "@/lib/content";
import { SITE_URL, absoluteUrl, latestContentDate } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteDate = latestContentDate();

  const projects: MetadataRoute.Sitemap = content.en.projects.map((project) => ({
    url: absoluteUrl(`/projects/${project.slug}`),
    lastModified: project.lastCommitISO ?? siteDate,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: siteDate,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: absoluteUrl("/projects"),
      lastModified: siteDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...projects,
    {
      url: absoluteUrl("/certificates"),
      lastModified: siteDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}
