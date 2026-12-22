"use client";

/**
 * Image URLs for next/image. Newsroom photos live on Cloudinary, which resizes
 * them and picks the best format itself (f_auto: AVIF/WebP/JPEG per browser),
 * so they never go through Vercel's Image Optimization and use none of its quota.
 * The site's own static images (logos, sample illustrations) are served as they are.
 */
const CLOUDINARY = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  const m = src.match(CLOUDINARY);
  if (!m) return src;
  // c_limit never enlarges a small original; q_auto lets Cloudinary choose the compression.
  const q = quality ? `q_${quality}` : "q_auto";
  return `${m[1]}f_auto,c_limit,w_${width},${q}/${m[2]}`;
}
