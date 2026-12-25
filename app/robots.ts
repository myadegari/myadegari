import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Every public page, stylesheet, script, and image is open to crawlers.
// One wildcard rule covers search engines (Googlebot, Bingbot, DuckDuckBot,
// Applebot, YandexBot) and AI systems as well: retrieval bots (OAI-SearchBot,
// ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User,
// DuckAssistBot, MistralAI-User) and training bots (GPTBot, ClaudeBot,
// Google-Extended, Applebot-Extended, CCBot). This is a public professional
// profile, so both kinds of access are allowed on purpose. To block training
// bots later, add a rule for those names with `disallow: "/"`.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
