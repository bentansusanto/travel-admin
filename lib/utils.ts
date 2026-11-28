import { type ClassValue, clsx } from "clsx";
import { Metadata } from "next";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateAvatarFallback(string: string) {
  const names = string.split(" ").filter((name: string) => name);
  const mapped = names.map((name: string) => name.charAt(0).toUpperCase());

  return mapped.join("");
}

export function generateMeta({
  title,
  description,
}: {
  title: string;
  description: string;
}): Metadata {
  return {
    title: `${title} - Pacific Travelindo`,
    description: description,
    openGraph: {
      images: [`/seo.jpg`]
    }
  };
}

export function formatMultilingual(val: any, lang: string = "id"): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      try {
        const parsed = JSON.parse(trimmed);
        return formatMultilingual(parsed, lang);
      } catch {
        return val;
      }
    }
    return val;
  }
  if (typeof val === "number") return String(val);
  if (typeof val === "object") {
    if (val[lang]) return String(val[lang]);
    if (val.id) return String(val.id);
    if (val.en) return String(val.en);
    if (val.tr) return String(val.tr);
    const first = Object.values(val)[0];
    if (first && typeof first !== "object") return String(first);
    return "";
  }
  return String(val || "");
}

/**
 * Returns the destination customer website URL for previewing articles.
 * - Local dev: http://localhost:3200/articles (or /articles/:slug)
 * - Staging: https://staging.pacifictravelindo.com/articles (or /articles/:slug)
 * - Production: https://pacifictravelindo.com/articles (or /articles/:slug)
 */
export function getArticlePreviewUrl(slug?: string): string {
  let baseUrl = "https://pacifictravelindo.com";

  if (process.env.NEXT_PUBLIC_TRAVELER_SITE_URL) {
    baseUrl = process.env.NEXT_PUBLIC_TRAVELER_SITE_URL.replace(/\/$/, "");
  } else if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".local")) {
      baseUrl = "http://localhost:3200";
    } else if (host.includes("staging")) {
      baseUrl = "https://staging.pacifictravelindo.com";
    } else {
      baseUrl = "https://pacifictravelindo.com";
    }
  } else if (process.env.NODE_ENV === "development") {
    baseUrl = "http://localhost:3200";
  }

  const cleanSlug = slug?.trim();
  return cleanSlug ? `${baseUrl}/articles/${cleanSlug}` : `${baseUrl}/articles`;
}
