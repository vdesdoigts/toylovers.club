import path from "node:path";
import sharp from "sharp";

export type ImageDimensions = { width: number; height: number };

export async function getImageDimensions(
  src: string
): Promise<ImageDimensions> {
  const metadata = await sharp(
    path.join(process.cwd(), "public", src)
  ).metadata();

  return metadata.autoOrient;
}
