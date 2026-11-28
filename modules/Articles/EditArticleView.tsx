"use client";

import { Button } from "@/components/ui/button";
import { useFindArticleByIdQuery } from "@/store/services/article.service";
import { IconAlertTriangle, IconArrowLeft } from "@tabler/icons-react";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ArticleForm from "./ArticleForm";

export default function EditArticleView() {
  const params = useParams();
  const id = params?.id as string;

  const {
    data: articleData,
    isLoading,
    error,
  } = useFindArticleByIdQuery(id, {
    skip: !id,
  });

  if (isLoading) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="size-8 animate-spin text-blue-600" />
        <p className="text-xs font-medium">Loading article details...</p>
      </div>
    );
  }

  if (error || !articleData?.data) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <IconAlertTriangle className="size-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900">Article Not Found</h2>
          <p className="max-w-sm text-xs text-slate-500">
            We were unable to locate the article with ID "{id}". It may have been deleted or archived.
          </p>
        </div>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="mt-2 h-9 gap-1.5 text-xs font-semibold">
          <Link href="/dashboard/articles">
            <IconArrowLeft className="size-4" />
            Back to Articles
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <ArticleForm
      key={articleData.data.id}
      initialData={articleData.data}
      isEdit={true}
    />
  );
}
