export function isVideo(src: string): boolean {
  return /\.(mp4|webm)$/i.test(src);
}

export function findFirstImage(content: string): string | undefined {
  return content.match(/\/lovers\/[^"'\s)]+\.(?:jpe?g|png|webp)/i)?.[0];
}
