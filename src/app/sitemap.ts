import { getAllArticles } from "@/lib/mdx";
import { absoluteUrl } from "@/lib/seo";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticles();
  const latestArticle = articles[0];

  return [
    {
      url: absoluteUrl("/interviews"),
      ...(latestArticle && {
        lastModified: new Date(latestArticle.metadata.publishedAt),
      }),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...articles.map((article) => ({
      url: absoluteUrl(`/interviews/${article.slug}`),
      lastModified: new Date(article.metadata.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
