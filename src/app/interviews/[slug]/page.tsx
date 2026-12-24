import { createMdxComponents } from "@/components/mdx-components/mdx-components";
import { getAllArticleSlugs, getArticleBySlug } from "@/lib/mdx";
import { getImageDimensions } from "@/lib/image-dimensions";
import { findFirstImage } from "@/lib/media";
import {
  editorName,
  generateArticleStructuredData,
  generateBreadcrumbStructuredData,
  generateImageGalleryStructuredData,
  generateSEOMetadata,
} from "@/lib/seo";
import type { Metadata } from "next";
import { MDXRemote } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = getAllArticleSlugs();
  return slugs.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    return { title: "Article Not Found" };
  }

  const { metadata } = article;
  const cover = metadata.covers[0];

  return generateSEOMetadata({
    title: `${metadata.title} - Toy Photographer Interview`,
    description: metadata.description,
    url: `/interviews/${slug}`,
    image: cover && {
      url: cover.src,
      alt: cover.alt,
      ...(await getImageDimensions(cover.src)),
    },
    type: "article",
    publishedTime: metadata.publishedAt,
    author: editorName,
    section: "Toy Photography Interviews",
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const { metadata, content } = article;

  const articleStructuredData = generateArticleStructuredData({
    title: metadata.title,
    description: metadata.description,
    publishedAt: metadata.publishedAt,
    slug,
    instagram: metadata.instagram,
    covers: metadata.covers,
  });

  const breadcrumbData = generateBreadcrumbStructuredData([
    { name: "Home", url: "/" },
    { name: "Interviews", url: "/interviews" },
    { name: metadata.title, url: `/interviews/${slug}` },
  ]);

  const imageGalleryData = metadata.covers
    ? generateImageGalleryStructuredData(metadata.covers, metadata.title)
    : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleStructuredData),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
      {imageGalleryData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(imageGalleryData) }}
        />
      )}

      <article className="c-article min-h-screen bg-white py-12">
        <MDXRemote
          source={content}
          components={createMdxComponents(findFirstImage(content))}
          options={{ blockJS: false }}
        />
      </article>

      <footer className=" w-full xl:max-w-6xl 2xl:max-w-7xl mx-auto mt-12 lg:mt-15 px-4 sm:px-8 xl:px-4">
        <div className="flex">
          <div className="flex-shrink-0 w-1/6 hidden xl:block" />
          <div className="border-t border-gray-200 py-8 max-w-4xl w-full">
            <div className="text-sm text-gray-600">
              Published on{" "}
              {new Date(metadata.publishedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
