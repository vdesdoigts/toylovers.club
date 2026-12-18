import { getAllArticles } from "@/lib/mdx";
import { absoluteUrl } from "@/lib/seo";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return getAllArticles().map((article) => ({
    url: absoluteUrl(`/interviews/${article.slug}`),
    lastModified: new Date(article.metadata.publishedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));
}
