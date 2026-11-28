import { z } from "zod";

// ─── FAQ Item Schema ────────────────────────────────────────────────────────
export const articleFaqSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "FAQ question cannot be empty")
    .max(300, "FAQ question must not exceed 300 characters"),
  answer: z
    .string()
    .trim()
    .min(1, "FAQ answer cannot be empty"),
});

// ─── Single Language Translation Schema ──────────────────────────────────────
export const articleTranslationSchema = z.object({
  language_code: z.enum(["en", "id", "tr"], {
    errorMap: () => ({ message: "Language code must be one of: en, id, tr" }),
  }),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters long")
    .max(255, "Title must not exceed 255 characters"),
  slug: z
    .string()
    .trim()
    .max(255, "Slug must not exceed 255 characters")
    .refine((val) => !val || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val), {
      message:
        "Slug must contain only lowercase letters, numbers, and hyphens (e.g. travel-tips-bali)",
    })
    .optional()
    .nullable(),
  excerpt: z
    .string()
    .trim()
    .max(500, "Excerpt must not exceed 500 characters")
    .optional()
    .nullable(),
  content: z
    .string()
    .trim()
    .min(10, "Article content must be at least 10 characters long"),
  meta_title: z
    .string()
    .trim()
    .max(60, "Meta title must not exceed 60 characters for optimal Google SEO")
    .optional()
    .nullable(),
  meta_description: z
    .string()
    .trim()
    .max(160, "Meta description must not exceed 160 characters for Google snippet")
    .optional()
    .nullable(),
  focus_keyword: z
    .string()
    .trim()
    .max(100, "Focus keyword must not exceed 100 characters")
    .optional()
    .nullable(),
  keywords: z
    .array(z.string().trim())
    .max(15, "Keywords can have at most 15 items")
    .optional(),
  og_image: z
    .string()
    .trim()
    .max(500, "OG image URL must not exceed 500 characters")
    .refine((val) => !val || /^https?:\/\/.+/.test(val), {
      message: "OG image must be a valid URL starting with http:// or https://",
    })
    .optional()
    .nullable(),
  canonical_url: z
    .string()
    .trim()
    .max(500, "Canonical URL must not exceed 500 characters")
    .refine((val) => !val || /^https?:\/\/.+/.test(val), {
      message: "Canonical URL must be a valid URL starting with http:// or https://",
    })
    .optional()
    .nullable(),
  faq: z
    .array(articleFaqSchema)
    .max(20, "At most 20 FAQ items allowed")
    .optional(),
});

// ─── Main Article Schema (Create) ───────────────────────────────────────────
export const createArticleSchema = z.object({
  category_id: z
    .string()
    .trim()
    .min(1, "Please select an article category"),
  thumbnail: z
    .string()
    .trim()
    .max(500, "Cover image URL must not exceed 500 characters")
    .refine((val) => !val || /^https?:\/\/.+/.test(val), {
      message: "Cover image must be a valid URL starting with http:// or https://",
    })
    .optional()
    .nullable(),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  published_at: z
    .string()
    .datetime({ message: "Invalid ISO date format for publication date" })
    .nullable()
    .optional(),
  is_featured: z.boolean().default(false),
  no_index: z.boolean().default(false),
  translations: z
    .array(articleTranslationSchema)
    .min(1, "At least one language translation (Title & Content) is required")
    .max(3, "At most 3 language translations allowed (EN, ID, TR)"),
});

// ─── Main Article Schema (Update) ───────────────────────────────────────────
export const updateArticleSchema = createArticleSchema.partial().extend({
  category_id: z
    .string()
    .trim()
    .min(1, "Please select an article category")
    .optional(),
  translations: z
    .array(articleTranslationSchema)
    .min(1, "At least one language translation (Title & Content) is required")
    .max(3, "At most 3 language translations allowed (EN, ID, TR)")
    .optional(),
});

export type CreateArticleInput = z.infer<typeof createArticleSchema>;
export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;
export type ArticleTranslationInput = z.infer<typeof articleTranslationSchema>;
export type ArticleFaqInput = z.infer<typeof articleFaqSchema>;
