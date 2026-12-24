import path from "node:path";
import sharp from "sharp";

export type ImageDimensions = { width: number; height: number };

export async function getImageDimensions(
  src: string
): Promise<ImageDimensions> {
  // Without the ignore hint, the file tracer bundles all of public/ into every route calling this.
  const metadata = await sharp(
    path.join(/* turbopackIgnore: true */ process.cwd(), "public", src)
  ).metadata();

  return metadata.autoOrient;
}

export function isVideo(src: string): boolean {
  return /\.(mp4|webm)$/i.test(src);
}

export async function withDimensions<T extends { src: string }>(
  images: T[]
): Promise<Array<T & ImageDimensions>> {
  return Promise.all(
    images.map(async (image) => ({
      ...image,
      ...(await getImageDimensions(image.src)),
    }))
  );
}

export function findFirstImage(content: string): string | undefined {
  return content.match(/\/lovers\/[^"'\s)]+\.(?:jpe?g|png|webp)/i)?.[0];
}
