type ArticleImageProps = {
  src: string;
  caption: string;
  width: number;
  height: number;
  className?: string;
};

export function ArticleImage({
  src,
  caption,
  width,
  height,
  className,
}: ArticleImageProps) {
  return (
    <div
      className={`c-article-image w-full xl:max-w-6xl 2xl:max-w-7xl mx-auto mt-12 lg:mt-15 px-4 sm:px-8 xl:px-4 ${
        className || ""
      }`}
    >
      <div className="flex">
        <div className="flex-shrink-0 w-1/6 hidden xl:block" />
        <div className="max-w-4xl w-full">
          <img
            src={src}
            alt={caption}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            className="w-full h-auto"
          />
          <div className="mt-2 text-sm text-gray-700">{caption}</div>
        </div>
      </div>
    </div>
  );
}
