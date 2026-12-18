import {
  InterviewList,
  type InterviewListItem,
} from "@/components/organisms/interview-list/interview-list";
import { getAllArticles } from "@/lib/mdx";
import { getImageDimensions } from "@/lib/image-dimensions";
import { absoluteUrl, generateSEOMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = generateSEOMetadata({
  title: "Interviews",
  description:
    "All Toy Lovers interviews with toy photographers from around the world.",
  url: "/interviews",
});

export default async function InterviewsPage() {
  const interviews: InterviewListItem[] = await Promise.all(
    getAllArticles().map(async ({ slug, metadata }) => {
      const cover = metadata.covers[0];

      return {
        slug,
        title: metadata.title,
        publishedAt: metadata.publishedAt,
        cover: cover && {
          ...cover,
          ...(await getImageDimensions(cover.src)),
        },
      };
    })
  );

  const itemListStructuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: interviews.map(({ slug, title }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: title,
      url: absoluteUrl(`/interviews/${slug}`),
    })),
  };

  return (
    <div className="bg-white py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(itemListStructuredData),
        }}
      />
      <header className="w-full xl:max-w-6xl 2xl:max-w-7xl mx-auto px-4 sm:px-8 xl:px-4">
        <h1 className="text-4xl lg:text-6xl mb-6 md:mb-10 font-sans">
          Interviews
        </h1>
      </header>
      <InterviewList interviews={interviews} />
    </div>
  );
}
