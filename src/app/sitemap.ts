import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://vivenciassuperdotadas.vercel.app";

const ROUTES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/sobre", priority: 0.8, changeFrequency: "monthly" },
  { path: "/conhecimento", priority: 0.9, changeFrequency: "monthly" },
  { path: "/profissionais", priority: 0.9, changeFrequency: "weekly" },
  { path: "/comunidade", priority: 0.8, changeFrequency: "daily" },
  { path: "/eventos", priority: 0.7, changeFrequency: "weekly" },
  { path: "/associe-se", priority: 0.8, changeFrequency: "monthly" },
  { path: "/apoie", priority: 0.6, changeFrequency: "weekly" },
  { path: "/loja", priority: 0.6, changeFrequency: "weekly" },
  { path: "/privacidade", priority: 0.3, changeFrequency: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
