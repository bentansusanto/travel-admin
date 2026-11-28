"use client";

import { Button } from "@/components/ui/button";
import {
  ArticleItem,
  useFindAllArticleCategoriesQuery,
  useFindAllArticlesQuery,
} from "@/store/services/article.service";
import {
  IconCategory,
  IconCheck,
  IconFileText,
  IconNews,
  IconPlus,
  IconSparkles,
} from "@tabler/icons-react";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useMemo } from "react";
import ArticlesDataTable from "./DataTable";

export default function ArticlesView() {
  const router = useRouter();

  const {
    data: articlesData,
    isLoading,
    isError,
    refetch,
  } = useFindAllArticlesQuery();

  const { data: categoriesData } = useFindAllArticleCategoriesQuery();

  const formattedData: ArticleItem[] = useMemo(() => {
    return articlesData?.data || (articlesData as any)?.datas || [];
  }, [articlesData]);

  const categories = useMemo(() => {
    return categoriesData?.data || (categoriesData as any)?.datas || [];
  }, [categoriesData]);

  // Dynamic KPI Metrics
  const totalArticles = articlesData?.meta?.total ?? formattedData.length;

  const publishedCount = useMemo(() => {
    return formattedData.filter(
      (a) => (a.status || "").toLowerCase() === "published"
    ).length;
  }, [formattedData]);

  const draftCount = useMemo(() => {
    return formattedData.filter(
      (a) => (a.status || "").toLowerCase() === "draft"
    ).length;
  }, [formattedData]);

  const uniqueCategoriesCount = useMemo(() => {
    if (categories.length > 0) return categories.length;
    const set = new Set(
      formattedData
        .map((a) => a.category?.name || a.category_name)
        .filter(Boolean)
    );
    return set.size;
  }, [categories, formattedData]);

  return (
    <div className="space-y-4">
      {/* 1. Header & Create Action */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 uppercase tracking-wider">
            <IconNews className="size-3.5" />
            <span>Editorial & Content Management</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Articles
          </h1>
          <p className="text-xs text-slate-500">
            Publish travel guides, destination highlights, multi-language SEO stories, and blogs.
          </p>
        </div>

        <Button
          asChild
          size="sm"
          className="h-9 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold gap-1.5 shadow-sm hover:shadow-md transition-all self-start sm:self-auto cursor-pointer">
          <Link href="/dashboard/articles/create">
            <IconPlus className="size-4" />
            <span>New Article</span>
          </Link>
        </Button>
      </div>

      {/* 2. Top Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-200/80 bg-white shadow-2xs">
          <div className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <IconNews className="size-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-medium">Total Articles</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{totalArticles}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-200/80 bg-white shadow-2xs">
          <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <IconCheck className="size-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-medium">Published Live</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{publishedCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-200/80 bg-white shadow-2xs">
          <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <IconFileText className="size-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-medium">Draft Articles</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{draftCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-200/80 bg-white shadow-2xs">
          <div className="flex size-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <IconCategory className="size-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-medium">Article Categories</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{uniqueCategoriesCount}</p>
          </div>
        </div>
      </div>

      {/* 3. Main Data Table */}
      {isLoading ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-xl border border-slate-200/80 bg-white shadow-2xs text-slate-500">
          <Loader2 className="size-8 animate-spin text-blue-600" />
          <p className="text-xs font-medium">Loading articles...</p>
        </div>
      ) : (
        <ArticlesDataTable
          data={formattedData}
          categories={categories}
          onOpenCreate={() => router.push("/dashboard/articles/create")}
        />
      )}
    </div>
  );
}
