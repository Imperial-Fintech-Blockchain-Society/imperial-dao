import type { MetadataRoute } from "next";
import { siteUrl, sitePaths } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return sitePaths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
