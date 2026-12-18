import type { Metadata } from "next";

export const siteUrl = "https://www.toylovers.club";
export const siteName = "Toy Lovers";

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).toString();
}

export type ArticleMetadata = {
  title: string;
  description: string;
  publishedAt: string;
  slug: string;
  instagram?: string;
  covers?: Array<{ src: string; alt: string }>;
};

export type SEOImage = {
  url: string;
  alt: string;
  width?: number;
  height?: number;
};

export type SEOConfig = {
  title: string;
  description: string;
  url: string;
  image?: SEOImage;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  section?: string;
};

export function generateSEOMetadata({
  title,
  description,
  url,
  image,
  type = "website",
  publishedTime,
  modifiedTime,
  author,
  section = "Photography",
}: SEOConfig): Metadata {
  const canonical = absoluteUrl(url);

  return {
    title,
    description,
    authors: [{ name: author ?? siteName }],
    category: section,
    openGraph: {
      type,
      locale: "en_US",
      url: canonical,
      siteName,
      title,
      description,
      // An `images` key, even undefined, overrides the file-based opengraph-image.
      ...(image && { images: [image] }),
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime && { modifiedTime }),
      ...(author && { authors: [author] }),
      ...(section && { section }),
    },
    twitter: {
      card: "summary_large_image",
      site: "@toylovers",
      creator: "@toylovers",
      title,
      description,
    },
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export function generateArticleStructuredData(
  article: ArticleMetadata,
  content?: string
) {
  const articleUrl = absoluteUrl(`/interviews/${article.slug}`);
  const mainImage = article.covers?.[0]?.src
    ? absoluteUrl(article.covers[0].src)
    : absoluteUrl("/og-image.jpg");

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    image: mainImage,
    author: {
      "@type": "Person",
      name: article.title,
      ...(article.instagram && {
        sameAs: [`https://instagram.com/${article.instagram}`],
      }),
    },
    publisher: {
      "@type": "Organization",
      name: siteName,
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/logo.png"),
        width: 200,
        height: 200,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    url: articleUrl,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    articleSection: "Toy Photography",
    keywords: [
      "toy photography",
      article.instagram,
      "creative photography",
      "action figures",
      "collectibles",
    ].filter(Boolean),
    ...(content && {
      wordCount: content.split(/\s+/).length,
      articleBody: content.substring(0, 500) + "...",
    }),
  };
}

export function generateBreadcrumbStructuredData(
  breadcrumbs: Array<{ name: string; url: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}

export function generateImageGalleryStructuredData(
  covers: Array<{ src: string; alt: string }>,
  title: string
) {
  if (!covers || covers.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: `${title} - Photo Gallery`,
    description: `Photography gallery featuring work by ${title}`,
    image: covers.map((cover) => ({
      "@type": "ImageObject",
      url: absoluteUrl(cover.src),
      description: cover.alt,
      caption: cover.alt,
    })),
  };
}
