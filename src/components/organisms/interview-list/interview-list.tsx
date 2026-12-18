import Link from "next/link";

export type InterviewListItem = {
  slug: string;
  title: string;
  publishedAt: string;
  cover?: { src: string; alt: string; width: number; height: number };
};

type InterviewListProps = {
  interviews: InterviewListItem[];
};

const priorityCount = 3;

export function InterviewList({ interviews }: InterviewListProps) {
  return (
    <ul className="c-interview-list w-full xl:max-w-6xl 2xl:max-w-7xl mx-auto px-4 sm:px-8 xl:px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {interviews.map(({ slug, title, publishedAt, cover }, index) => (
        <li key={slug}>
          <Link href={`/interviews/${slug}`} className="group block">
            {cover ? (
              <img
                src={cover.src}
                alt={cover.alt}
                width={cover.width}
                height={cover.height}
                loading={index < priorityCount ? "eager" : "lazy"}
                fetchPriority={index < priorityCount ? "high" : "auto"}
                decoding="async"
                className="w-full aspect-[3/2] object-cover"
              />
            ) : (
              <div className="w-full aspect-[3/2] bg-gray-100" />
            )}
            <h2 className="mt-4 text-2xl font-sans group-hover:underline">
              {title}
            </h2>
            <time dateTime={publishedAt} className="text-sm text-gray-600">
              {new Date(publishedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          </Link>
        </li>
      ))}
    </ul>
  );
}
