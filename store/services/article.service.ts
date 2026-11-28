import { baseApi } from "../api/baseApi";

export interface ArticleFaqItem {
  question: string;
  answer: string;
}

export interface ArticleTranslation {
  id?: string;
  language_code: "id" | "en" | "tr" | string;
  title: string;
  slug?: string;
  url?: string;
  excerpt?: string | null;
  content: string;
  meta_title?: string | null;
  meta_description?: string | null;
  focus_keyword?: string | null;
  keywords?: string[];
  og_image?: string | null;
  og_image_alt?: string | null;
  canonical_url?: string | null;
  faq?: ArticleFaqItem[];
  key_takeaways?: string[];
  reading_time_minutes?: number;
  cta_label?: string | null;
  cta_url?: string | null;
}

export interface ArticleCategory {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  order_index: number;
  created_at?: string;
  updated_at?: string;
}

export interface ArticleItem {
  id: string;
  category_id: string | null;
  category?: ArticleCategory | null;
  category_name?: string;
  country_id?: string | null;
  state_id?: string | null;
  author_id?: string | null;
  thumbnail?: string | null;
  status: "draft" | "published" | "archived" | string;
  published_at?: string | null;
  is_featured: boolean;
  no_index: boolean;
  view_count: number;
  translations: ArticleTranslation[];
  created_at?: string;
  updated_at?: string;
}

export interface ArticleFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  category_id?: string;
  category?: string;
  status?: string;
  is_featured?: string;
  language?: string;
  country_id?: string;
  state_id?: string;
}

export interface ArticlesResponse {
  message: string;
  data: ArticleItem[];
  datas?: ArticleItem[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface SingleArticleResponse {
  message: string;
  data: ArticleItem;
}

export interface ArticleCategoriesResponse {
  message: string;
  data: ArticleCategory[];
  datas?: ArticleCategory[];
}

export interface CreateArticlePayload {
  category_id: string;
  country_id?: string | null;
  state_id?: string | null;
  thumbnail?: string | null;
  status?: "draft" | "published" | "archived";
  published_at?: string | null;
  is_featured?: boolean;
  no_index?: boolean;
  translations: ArticleTranslation[];
}

export interface UpdateArticlePayload extends Partial<CreateArticlePayload> {}

export const articleService = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    findAllArticles: builder.query<ArticlesResponse, ArticleFilterParams | void>({
      query: (params) => ({
        url: "/articles/manage",
        method: "GET",
        params: {
          limit: 100,
          ...(params || {}),
        },
      }),
      transformResponse: (response: any) => {
        const items = response?.datas || response?.data || [];
        return {
          ...response,
          data: items,
          datas: items,
        };
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: "Articles" as const, id })),
              { type: "Articles", id: "LIST" },
            ]
          : [{ type: "Articles", id: "LIST" }],
    }),

    findArticleById: builder.query<SingleArticleResponse, string>({
      query: (id) => ({
        url: `/articles/manage/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => ({
        ...response,
        data: response?.data || response?.datas || response,
      }),
      providesTags: (result, error, id) => [{ type: "Articles", id }],
    }),

    findAllArticleCategories: builder.query<ArticleCategoriesResponse, void>({
      query: () => ({
        url: "/article-categories/manage",
        method: "GET",
      }),
      transformResponse: (response: any) => {
        const items = response?.datas || response?.data || [];
        return {
          ...response,
          data: items,
          datas: items,
        };
      },
      providesTags: ["ArticleCategories"],
    }),

    createArticle: builder.mutation<SingleArticleResponse, CreateArticlePayload>({
      query: (body) => ({
        url: "/articles",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Articles", id: "LIST" }],
    }),

    updateArticle: builder.mutation<SingleArticleResponse, { id: string; body: UpdateArticlePayload }>({
      query: ({ id, body }) => ({
        url: `/articles/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Articles", id },
        { type: "Articles", id: "LIST" },
      ],
    }),

    deleteArticle: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/articles/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Articles", id: "LIST" }],
    }),
  }),
});

export const {
  useFindAllArticlesQuery,
  useFindArticleByIdQuery,
  useFindAllArticleCategoriesQuery,
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useDeleteArticleMutation,
} = articleService;
