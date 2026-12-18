"use client";

import type { ArticleSummary } from "@/lib/mdx";
import Link from "next/link";
import { usePathname } from "next/navigation";

type InterviewCounterProps = {
  articles: ArticleSummary[];
};

export function InterviewCounter({ articles }: InterviewCounterProps) {
  const pathname = usePathname();

  const currentIndex =
    pathname === "/"
      ? 0
      : articles.findIndex(
          (article) => pathname === `/interviews/${article.slug}`
        );
  const currentArticle = articles[currentIndex];

  return (
    <Link
      href="/interviews"
      className="font-sans text-sm truncate hover:underline"
    >
      {currentArticle
        ? `${articles.length - currentIndex}/${articles.length}`
        : articles.length}{" "}
      interviews
      {currentArticle && (
        <>
          {" "}
          <span className="hidden sm:inline-block">
            {" — "}
            {currentArticle.title}
          </span>
        </>
      )}
    </Link>
  );
}
