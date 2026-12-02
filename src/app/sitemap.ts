import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/url";

const ROUTES = ["", "/programs", "/booth", "/immersion", "/partners", "/circle", "/team"];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((r) => ({
    url: `${SITE_URL}${r}`,
    changeFrequency: "weekly",
    priority: r === "" ? 1 : 0.8,
  }));
}
