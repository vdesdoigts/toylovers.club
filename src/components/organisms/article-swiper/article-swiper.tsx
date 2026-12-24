import { ImageSwiper } from "@/components/organisms/image-swiper/image-swiper";
import type { ComponentProps } from "react";

type ArticleSwiperProps = {
  slides: ComponentProps<typeof ImageSwiper>["slides"];
  className?: string;
  copyright?: string;
};

export function ArticleSwiper({
  slides,
  className,
  copyright,
}: ArticleSwiperProps) {
  return (
    <div
      className={`c-article-swiper mt-12 lg:mt-15 mx-auto w-full xl:max-w-6xl 2xl:max-w-7xl px-4 sm:px-8 xl:px-4 ${
        className || ""
      }`}
    >
      <ImageSwiper slides={slides} copyright={copyright} />
    </div>
  );
}
