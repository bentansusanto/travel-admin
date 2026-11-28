import {
  ArticleCategory,
  ArticleFaqItem,
  ArticleItem,
  ArticleTranslation,
} from "@/store/services/article.service";

export type {
  ArticleCategory,
  ArticleFaqItem,
  ArticleItem,
  ArticleTranslation,
};

export type ArticleStatusType = "draft" | "published" | "archived";

export interface ArticleFormValues {
  category_id: string;
  country_id?: string;
  state_id?: string;
  thumbnail: string;
  status: ArticleStatusType;
  is_featured: boolean;
  no_index: boolean;
  published_at?: string;
  translations: {
    en: {
      title: string;
      slug: string;
      excerpt: string;
      content: string;
      meta_title: string;
      meta_description: string;
      focus_keyword: string;
      keywords: string[];
      og_image: string;
      canonical_url: string;
      cta_label: string;
      cta_url: string;
      faq: ArticleFaqItem[];
      key_takeaways: string[];
    };
    id: {
      title: string;
      slug: string;
      excerpt: string;
      content: string;
      meta_title: string;
      meta_description: string;
      focus_keyword: string;
      keywords: string[];
      og_image: string;
      canonical_url: string;
      cta_label: string;
      cta_url: string;
      faq: ArticleFaqItem[];
      key_takeaways: string[];
    };
    tr: {
      title: string;
      slug: string;
      excerpt: string;
      content: string;
      meta_title: string;
      meta_description: string;
      focus_keyword: string;
      keywords: string[];
      og_image: string;
      canonical_url: string;
      cta_label: string;
      cta_url: string;
      faq: ArticleFaqItem[];
      key_takeaways: string[];
    };
  };
}
