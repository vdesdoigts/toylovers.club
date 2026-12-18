import { getImageDimensions, isVideo, withDimensions } from "@/lib/media";
import type { ComponentProps } from "react";
import { Badge, Button, Card } from "../index";
import { ArticleBlockquote } from "../organisms/article-blockquote/article-blockquote";
import { ArticleBody } from "../organisms/article-body/article-body";
import { ArticleHeader } from "../organisms/article-header/article-header";
import { ArticleImage } from "../organisms/article-image/article-image";
import { ArticleMediasGrid } from "../organisms/article-medias-grid/article-medias-grid";
import { ArticleMediasShowcase } from "../organisms/article-medias-showcase/article-medias-showcase";
import { ArticleSwiper } from "../organisms/article-swiper/article-swiper";
import { ArticleVideo } from "../organisms/article-video/article-video";

type WithoutDimensions<T> = Omit<T, "width" | "height">;

type MediaListProps<C extends typeof ArticleMediasGrid> = Omit<
  ComponentProps<C>,
  "images"
> & {
  images: WithoutDimensions<ComponentProps<C>["images"][number]>[];
};

type PriorityProps = { priorityImage?: string };

async function MeasuredArticleImage({
  priorityImage,
  ...props
}: WithoutDimensions<ComponentProps<typeof ArticleImage>> & PriorityProps) {
  return (
    <ArticleImage
      {...props}
      {...(await getImageDimensions(props.src))}
      isPriority={props.src === priorityImage}
    />
  );
}

async function MeasuredArticleMediasGrid({
  images,
  ...props
}: MediaListProps<typeof ArticleMediasGrid>) {
  return <ArticleMediasGrid {...props} images={await withDimensions(images)} />;
}

async function MeasuredArticleMediasShowcase({
  images,
  ...props
}: MediaListProps<typeof ArticleMediasShowcase>) {
  return (
    <ArticleMediasShowcase {...props} images={await withDimensions(images)} />
  );
}

async function MeasuredArticleSwiper({
  slides,
  priorityImage,
  ...props
}: ComponentProps<typeof ArticleSwiper> & PriorityProps) {
  const measuredSlides = await Promise.all(
    slides.map(async (slide) =>
      isVideo(slide.image)
        ? slide
        : {
            ...slide,
            ...(await getImageDimensions(slide.image)),
            isPriority: slide.image === priorityImage,
          }
    )
  );

  return <ArticleSwiper {...props} slides={measuredSlides} />;
}

const staticMdxComponents = {
  // Design system components
  Button,
  Card,
  Badge,

  // Organism components for article layouts
  ArticleVideo,
  ArticleMediasGrid: MeasuredArticleMediasGrid,
  ArticleMediasShowcase: MeasuredArticleMediasShowcase,
  ArticleBlockquote,
  ArticleBody,
  ArticleHeader,

  // Custom link styling
  a: ({
    children,
    href,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} className="hover:underline" {...props}>
      {children}
    </a>
  ),

  // Custom heading overrides
  h1: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1
      className="c-article-h1 text-4xl lg:text-6xl mb-10 font-sans"
      {...props}
    >
      {children}
    </h1>
  ),

  h2: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      className="c-article-h2 text-2xl lg:text-4xl font-sans mb-5 mt-15"
      {...props}
    >
      {children}
    </h2>
  ),

  // Custom paragraph styling
  p: ({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="c-article-p mt-3" {...props}>
      {children}
    </p>
  ),
};

export function createMdxComponents(priorityImage?: string) {
  return {
    ...staticMdxComponents,
    ArticleSwiper: (props: ComponentProps<typeof ArticleSwiper>) => (
      <MeasuredArticleSwiper {...props} priorityImage={priorityImage} />
    ),
    ArticleImage: (
      props: WithoutDimensions<ComponentProps<typeof ArticleImage>>
    ) => <MeasuredArticleImage {...props} priorityImage={priorityImage} />,
  };
}
