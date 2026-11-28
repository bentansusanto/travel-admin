"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { TagInput } from "@/components/ui/tag-input";
import { cn } from "@/lib/utils";
import {
  ArticleCategory,
  ArticleItem,
  CreateArticlePayload,
  useCreateArticleMutation,
  useFindAllArticleCategoriesQuery,
  useUpdateArticleMutation,
} from "@/store/services/article.service";
import {
  createArticleSchema,
  updateArticleSchema,
  articleTranslationSchema,
} from "./schema";
import { format } from "date-fns";
import {
  IconAlertCircle,
  IconArrowLeft,
  IconCalendar,
  IconCheck,
  IconClock,
  IconHelpCircle,
  IconLanguage,
  IconNews,
  IconPhoto,
  IconPlus,
  IconSearch,
  IconSparkles,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import { toast } from "sonner";

interface ArticleFormProps {
  initialData?: ArticleItem | null;
  isEdit?: boolean;
}

interface TranslationState {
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
  faq: { question: string; answer: string }[];
}

const emptyTranslation = (): TranslationState => ({
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  meta_title: "",
  meta_description: "",
  focus_keyword: "",
  keywords: [],
  og_image: "",
  canonical_url: "",
  faq: [],
});

export default function ArticleForm({
  initialData,
  isEdit = false,
}: ArticleFormProps) {
  const router = useRouter();

  const [createArticle, { isLoading: isCreating }] = useCreateArticleMutation();
  const [updateArticle, { isLoading: isUpdating }] = useUpdateArticleMutation();
  const isSubmitting = isCreating || isUpdating;

  const { data: categoriesData } = useFindAllArticleCategoriesQuery();
  const categories = useMemo(() => {
    return categoriesData?.data || (categoriesData as any)?.datas || [];
  }, [categoriesData]);

  // ─── 0. Validation Errors State ─────────────────────────────────────
  const [errors, setErrors] = useState<Record<string, string>>({});

  const clearError = (fieldKey: string) => {
    if (errors[fieldKey]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldKey];
        return next;
      });
    }
  };

  const hasLangErrors = (lang: "en" | "id" | "tr") => {
    return Object.keys(errors).some((key) => key.startsWith(`${lang}.`));
  };

  // ─── 1. General Info State ──────────────────────────────────────────
  const [categoryId, setCategoryId] = useState<string>(
    () => initialData?.category_id || ""
  );
  const [status, setStatus] = useState<"draft" | "published" | "archived">(
    () => (initialData?.status as any) || "draft"
  );
  const [thumbnail, setThumbnail] = useState<string>(
    () => initialData?.thumbnail || ""
  );
  const [isFeatured, setIsFeatured] = useState<boolean>(
    () => initialData?.is_featured || false
  );
  const [noIndex, setNoIndex] = useState<boolean>(
    () => initialData?.no_index || false
  );
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(() => {
    if (initialData?.published_at) {
      try {
        return new Date(initialData.published_at);
      } catch {
        return undefined;
      }
    }
    return undefined;
  });

  const [timeString, setTimeString] = useState<string>(() => {
    if (initialData?.published_at) {
      try {
        return format(new Date(initialData.published_at), "HH:mm");
      } catch {
        return "09:00";
      }
    }
    return "09:00";
  });

  // ─── 2. Multi-Language State ────────────────────────────────────────
  const [activeLangTab, setActiveLangTab] = useState<"en" | "id" | "tr">("en");

  const [enState, setEnState] = useState<TranslationState>(() => {
    const t = initialData?.translations?.find((tr) => tr.language_code === "en");
    if (!t) return emptyTranslation();
    return {
      title: t.title || "",
      slug: t.slug || "",
      excerpt: t.excerpt || "",
      content: t.content || "",
      meta_title: t.meta_title || "",
      meta_description: t.meta_description || "",
      focus_keyword: t.focus_keyword || "",
      keywords: Array.isArray(t.keywords)
        ? t.keywords
        : t.keywords
        ? String(t.keywords)
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean)
        : [],
      og_image: t.og_image || "",
      canonical_url: t.canonical_url || "",
      faq: (t.faq || []).map((f) => ({ question: f.question, answer: f.answer })),
    };
  });

  const [idState, setIdState] = useState<TranslationState>(() => {
    const t = initialData?.translations?.find((tr) => tr.language_code === "id");
    if (!t) return emptyTranslation();
    return {
      title: t.title || "",
      slug: t.slug || "",
      excerpt: t.excerpt || "",
      content: t.content || "",
      meta_title: t.meta_title || "",
      meta_description: t.meta_description || "",
      focus_keyword: t.focus_keyword || "",
      keywords: Array.isArray(t.keywords)
        ? t.keywords
        : t.keywords
        ? String(t.keywords)
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean)
        : [],
      og_image: t.og_image || "",
      canonical_url: t.canonical_url || "",
      faq: (t.faq || []).map((f) => ({ question: f.question, answer: f.answer })),
    };
  });

  const [trState, setTrState] = useState<TranslationState>(() => {
    const t = initialData?.translations?.find((tr) => tr.language_code === "tr");
    if (!t) return emptyTranslation();
    return {
      title: t.title || "",
      slug: t.slug || "",
      excerpt: t.excerpt || "",
      content: t.content || "",
      meta_title: t.meta_title || "",
      meta_description: t.meta_description || "",
      focus_keyword: t.focus_keyword || "",
      keywords: Array.isArray(t.keywords)
        ? t.keywords
        : t.keywords
        ? String(t.keywords)
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean)
        : [],
      og_image: t.og_image || "",
      canonical_url: t.canonical_url || "",
      faq: (t.faq || []).map((f) => ({ question: f.question, answer: f.answer })),
    };
  });

  const currentTranslation =
    activeLangTab === "en" ? enState : activeLangTab === "id" ? idState : trState;

  const updateCurrentTranslation = (patch: Partial<TranslationState>) => {
    if (activeLangTab === "en") setEnState((prev) => ({ ...prev, ...patch }));
    else if (activeLangTab === "id") setIdState((prev) => ({ ...prev, ...patch }));
    else setTrState((prev) => ({ ...prev, ...patch }));
  };

  // FAQ Helpers for current active language
  const handleAddFaq = () => {
    updateCurrentTranslation({
      faq: [...currentTranslation.faq, { question: "", answer: "" }],
    });
  };

  const handleUpdateFaq = (index: number, field: "question" | "answer", val: string) => {
    const updated = [...currentTranslation.faq];
    updated[index] = { ...updated[index], [field]: val };
    updateCurrentTranslation({ faq: updated });
  };

  const handleRemoveFaq = (index: number) => {
    updateCurrentTranslation({
      faq: currentTranslation.faq.filter((_, i) => i !== index),
    });
  };

  // ─── 3. Strict Zod Submission Handler ────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const localErrors: Record<string, string> = {};
    const populatedTranslations: any[] = [];

    // Check each language state
    const langConfigs: { code: "en" | "id" | "tr"; state: TranslationState }[] = [
      { code: "en", state: enState },
      { code: "id", state: idState },
      { code: "tr", state: trState },
    ];

    for (const { code, state } of langConfigs) {
      const isTouched = Boolean(
        state.title.trim() ||
        state.content.trim() ||
        state.excerpt.trim() ||
        state.slug.trim() ||
        state.meta_title.trim() ||
        state.meta_description.trim() ||
        state.focus_keyword.trim() ||
        state.keywords.length > 0 ||
        state.og_image.trim() ||
        state.canonical_url.trim() ||
        state.faq.length > 0
      );

      // If user provided input for this language (or for English if creating new article)
      if (isTouched || code === "en") {
        // Filter out completely blank FAQ items
        const candidateFaqs = state.faq.filter(
          (f) => f.question.trim() || f.answer.trim()
        );

        const transData = {
          language_code: code,
          title: state.title.trim(),
          slug: state.slug.trim() || null,
          excerpt: state.excerpt.trim() || null,
          content: state.content.trim(),
          meta_title: state.meta_title.trim() || null,
          meta_description: state.meta_description.trim() || null,
          focus_keyword: state.focus_keyword.trim() || null,
          keywords: state.keywords.length > 0 ? state.keywords : undefined,
          og_image: state.og_image.trim() || null,
          canonical_url: state.canonical_url.trim() || null,
          faq: candidateFaqs.length > 0 ? candidateFaqs : undefined,
        };

        const transValidation = articleTranslationSchema.safeParse(transData);
        if (!transValidation.success) {
          transValidation.error.issues.forEach((issue) => {
            const fieldKey = issue.path.join(".");
            localErrors[`${code}.${fieldKey}`] = issue.message;
          });
        } else {
          populatedTranslations.push(transValidation.data);
        }
      }
    }

    // Prepare published_at
    let publishedAtIso: string | null = null;
    if (selectedDate) {
      const d = new Date(selectedDate);
      const [hours, minutes] = (timeString || "00:00").split(":").map(Number);
      d.setHours(hours || 0, minutes || 0, 0, 0);
      publishedAtIso = d.toISOString();
    }

    const rawPayload = {
      category_id: categoryId,
      thumbnail: thumbnail.trim() || null,
      status,
      is_featured: isFeatured,
      no_index: noIndex,
      published_at: publishedAtIso,
      translations: populatedTranslations,
    };

    const schemaToValidate = isEdit ? updateArticleSchema : createArticleSchema;
    const articleValidation = schemaToValidate.safeParse(rawPayload);

    if (!articleValidation.success) {
      articleValidation.error.issues.forEach((issue) => {
        if (issue.path[0] === "translations" && typeof issue.path[1] === "number") {
          const transIdx = issue.path[1];
          const langCode = populatedTranslations[transIdx]?.language_code || "en";
          const subField = issue.path.slice(2).join(".");
          localErrors[`${langCode}.${subField}`] = issue.message;
        } else {
          const topField = issue.path.join(".");
          localErrors[topField] = issue.message;
        }
      });
    }

    // If there are validation errors, halt and present them clearly
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);

      const firstKey = Object.keys(localErrors)[0];
      const firstMsg = localErrors[firstKey];

      // Auto-switch to the tab that has the validation error
      if (firstKey.startsWith("en.")) setActiveLangTab("en");
      else if (firstKey.startsWith("id.")) setActiveLangTab("id");
      else if (firstKey.startsWith("tr.")) setActiveLangTab("tr");

      toast.error(firstMsg || "Please fix validation errors before saving.");
      return;
    }

    const payload: CreateArticlePayload = {
      category_id: categoryId,
      thumbnail: thumbnail.trim() || null,
      status,
      is_featured: isFeatured,
      no_index: noIndex,
      published_at: publishedAtIso,
      translations: populatedTranslations,
    };

    try {
      if (isEdit && initialData?.id) {
        await updateArticle({ id: initialData.id, body: payload }).unwrap();
        toast.success("Article updated successfully!");
      } else {
        await createArticle(payload).unwrap();
        toast.success("Article created successfully!");
      }
      router.push("/dashboard/articles");
    } catch (err: any) {
      toast.error(
        err?.data?.message ||
          (isEdit ? "Failed to update article" : "Failed to create article")
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Top Header Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            asChild
            className="size-8 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100">
            <Link href="/dashboard/articles">
              <IconArrowLeft className="size-4" />
            </Link>
          </Button>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                Article Management
              </span>
              <Badge
                variant="outline"
                className="h-4.5 px-1.5 text-[9px] font-semibold text-slate-600 border-slate-200">
                {isEdit ? "Edit Article" : "New Article"}
              </Badge>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              {isEdit ? "Edit Article" : "Create New Article"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => router.push("/dashboard/articles")}
            className="h-9 text-xs border-slate-200 font-semibold text-slate-700">
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting}
            className="h-9 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold gap-1.5 shadow-sm hover:shadow-md transition-all cursor-pointer">
            {isSubmitting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <IconCheck className="size-4" />
                <span>{isEdit ? "Save Changes" : "Publish Article"}</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Global Validation Banner if any translation or top-level error */}
      {errors.translations && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <IconAlertCircle className="size-4 shrink-0 text-rose-500" />
          <span className="font-medium">{errors.translations}</span>
        </div>
      )}

      {/* Main Grid: Left Settings (5 cols) & Right Content (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (5 cols): General Config & Media */}
        <div className="lg:col-span-5 space-y-5">
          {/* Card 1: Article Properties */}
          <Card className="border-slate-200/80 shadow-xs bg-white py-0 gap-0 overflow-hidden">
            <CardHeader className="px-5 py-3.5 border-b border-slate-100 [.border-b]:pb-3.5 flex flex-row items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                <IconNews className="size-4" />
              </div>
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">
                  General Information
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500">
                  Configure category, publishing status, and display options.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              {/* Category Select */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  Article Category <span className="text-rose-500">*</span>
                </Label>
                <Select
                  value={categoryId}
                  onValueChange={(val) => {
                    setCategoryId(val);
                    clearError("category_id");
                  }}>
                  <SelectTrigger
                    className={cn(
                      "h-9 text-xs bg-white border-slate-200",
                      errors.category_id && "border-rose-500 ring-1 ring-rose-500/30"
                    )}>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat: ArticleCategory) => (
                      <SelectItem key={cat.id} value={cat.id} className="text-xs">
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category_id && (
                  <p className="text-[11px] font-medium text-rose-500 mt-1">
                    {errors.category_id}
                  </p>
                )}
              </div>

              {/* Status Select */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">Publication Status</Label>
                <Select
                  value={status}
                  onValueChange={(val: any) => setStatus(val)}>
                  <SelectTrigger className="h-9 text-xs bg-white border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft" className="text-xs">
                      Draft (Private preview)
                    </SelectItem>
                    <SelectItem value="published" className="text-xs">
                      Published (Live on website)
                    </SelectItem>
                    <SelectItem value="archived" className="text-xs">
                      Archived (Hidden from public)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Scheduled / Publication Date (Modern Shadcn Date Picker & Popover) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-slate-700">
                    Scheduled / Publish Date
                  </Label>
                  {selectedDate && (
                    <button
                      type="button"
                      onClick={() => setSelectedDate(undefined)}
                      className="text-[10px] text-rose-500 hover:text-rose-600 font-medium flex items-center gap-0.5 cursor-pointer">
                      <IconX className="size-3" />
                      <span>Clear (Publish Now)</span>
                    </button>
                  )}
                </div>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      type="button"
                      className={cn(
                        "h-9 w-full justify-start text-left text-xs font-normal bg-white border-slate-200 hover:bg-slate-50 shadow-2xs focus-visible:ring-1 focus-visible:ring-blue-500",
                        !selectedDate && "text-slate-400"
                      )}>
                      <IconCalendar className="mr-2 size-4 text-blue-600 shrink-0" />
                      {selectedDate ? (
                        <span className="font-medium text-slate-800">
                          {format(selectedDate, "PPP")} • {timeString}
                        </span>
                      ) : (
                        <span>Publish immediately (or pick a date)</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-auto p-0 bg-white border-slate-200 shadow-lg rounded-xl overflow-hidden"
                    align="start">
                    <div className="p-2 border-b border-slate-100 flex items-center justify-between gap-1 text-xs bg-slate-50/50">
                      <span className="text-[11px] font-semibold text-slate-600">Quick select:</span>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-[10px] hover:bg-white"
                          onClick={() => setSelectedDate(new Date())}>
                          Today
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-[10px] hover:bg-white"
                          onClick={() => {
                            const tmrw = new Date();
                            tmrw.setDate(tmrw.getDate() + 1);
                            setSelectedDate(tmrw);
                          }}>
                          Tomorrow
                        </Button>
                      </div>
                    </div>

                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => setSelectedDate(date)}
                      initialFocus
                    />

                    <div className="p-2.5 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50/60">
                      <div className="flex items-center gap-1.5">
                        <IconClock className="size-3.5 text-slate-400" />
                        <span className="text-xs text-slate-600 font-medium">Time:</span>
                        <Input
                          type="time"
                          value={timeString}
                          onChange={(e) => setTimeString(e.target.value)}
                          className="h-7 w-24 text-xs font-mono bg-white"
                        />
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        className="h-7 text-xs px-2.5 font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/70"
                        onClick={() => {
                          if (!selectedDate) setSelectedDate(new Date());
                        }}>
                        Set Date
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>

                <p className="text-[10px] text-slate-400">
                  {selectedDate
                    ? `Article scheduled to go live on ${format(selectedDate, "PPP")} at ${timeString}.`
                    : "Leave empty to publish immediately upon saving."}
                </p>
              </div>

              {/* Toggles */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                      <IconSparkles className="size-3.5 text-amber-500" />
                      Featured Article
                    </Label>
                    <p className="text-[10px] text-slate-500">
                      Pin article to featured hero sliders and blog carousels.
                    </p>
                  </div>
                  <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-xs font-semibold text-slate-800">
                      No-Index Tag (SEO)
                    </Label>
                    <p className="text-[10px] text-slate-500">
                      Instruct Google & search crawlers not to index this page.
                    </p>
                  </div>
                  <Switch checked={noIndex} onCheckedChange={setNoIndex} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Featured Visual & Thumbnail */}
          <Card className="border-slate-200/80 shadow-xs bg-white py-0 gap-0 overflow-hidden">
            <CardHeader className="px-5 py-3.5 border-b border-slate-100 [.border-b]:pb-3.5 flex flex-row items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
                <IconPhoto className="size-4" />
              </div>
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">
                  Media & Visual
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500">
                  Primary cover banner and social sharing graphic.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="p-5 space-y-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">Cover Image URL</Label>
                <Input
                  placeholder="https://images.unsplash.com/photo-..."
                  value={thumbnail}
                  onChange={(e) => {
                    setThumbnail(e.target.value);
                    clearError("thumbnail");
                  }}
                  className={cn(
                    "h-9 text-xs bg-white border-slate-200",
                    errors.thumbnail && "border-rose-500 ring-1 ring-rose-500/30"
                  )}
                />
                {errors.thumbnail && (
                  <p className="text-[11px] font-medium text-rose-500 mt-1">
                    {errors.thumbnail}
                  </p>
                )}
              </div>

              {/* Visual Preview */}
              <div className="relative aspect-video w-full rounded-lg border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
                {thumbnail ? (
                  <img
                    src={thumbnail}
                    alt="Preview"
                    className="size-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-slate-400">
                    <IconPhoto className="size-8" />
                    <span className="text-[11px]">No cover preview available</span>
                  </div>
                )}
              </div>
              <p className="text-[10px] text-slate-400">
                Recommended ratio: 16:9 or 1200×630 px for optimal Twitter & OpenGraph card displays.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Right Column (7 cols): Multi-language Localized Content & SEO */}
        <div className="lg:col-span-7 space-y-5">
          <Card className="border-slate-200/80 shadow-xs bg-white py-0 gap-0 overflow-hidden">
            <CardHeader className="px-5 py-3.5 border-b border-slate-100 [.border-b]:pb-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                  <IconLanguage className="size-4" />
                </div>
                <div>
                  <CardTitle className="text-sm font-bold text-slate-900">
                    Localized Article Content
                  </CardTitle>
                  <CardDescription className="text-[11px] text-slate-500">
                    Provide article titles, content, excerpts, and SEO metadata across languages.
                  </CardDescription>
                </div>
              </div>

              {/* Language Switch Tabs with Error Indicators */}
              <Tabs
                value={activeLangTab}
                onValueChange={(val) => setActiveLangTab(val as "en" | "id" | "tr")}
                className="w-fit">
                <TabsList className="bg-slate-100 p-0.5 rounded-lg h-7.5">
                  <TabsTrigger
                    value="en"
                    className="relative text-xs font-semibold px-2.5 py-0.5 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-2xs rounded-md">
                    <span>English (EN)</span>
                    {hasLangErrors("en") && (
                      <span className="ml-1.5 size-1.5 rounded-full bg-rose-500 animate-pulse" />
                    )}
                  </TabsTrigger>
                  <TabsTrigger
                    value="id"
                    className="relative text-xs font-semibold px-2.5 py-0.5 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-2xs rounded-md">
                    <span>Indonesia (ID)</span>
                    {hasLangErrors("id") && (
                      <span className="ml-1.5 size-1.5 rounded-full bg-rose-500 animate-pulse" />
                    )}
                  </TabsTrigger>
                  <TabsTrigger
                    value="tr"
                    className="relative text-xs font-semibold px-2.5 py-0.5 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-2xs rounded-md">
                    <span>Turkish (TR)</span>
                    {hasLangErrors("tr") && (
                      <span className="ml-1.5 size-1.5 rounded-full bg-rose-500 animate-pulse" />
                    )}
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              {/* Language Notice Badge */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/60 text-xs text-slate-600">
                <span className="font-semibold text-slate-900 uppercase">
                  Currently editing: {activeLangTab.toUpperCase()}
                </span>
                <span className="text-slate-400">|</span>
                <span className="text-[11px] text-slate-500">
                  Fields in this tab apply specifically to {activeLangTab === "en" ? "English" : activeLangTab === "id" ? "Indonesian" : "Turkish"} readers.
                </span>
              </div>

              {/* Article Title */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  Article Title ({activeLangTab.toUpperCase()})
                  {activeLangTab === "en" && <span className="text-rose-500">*</span>}
                </Label>
                <Input
                  placeholder={
                    activeLangTab === "en"
                      ? "e.g. 10 Must-Visit Spiritual Landmarks in Istanbul"
                      : activeLangTab === "id"
                      ? "contoh: 10 Tempat Wisata Religi Terbaik di Istanbul"
                      : "Örn: İstanbul'da Görülmesi Gereken 10 Tarihi Yer"
                  }
                  value={currentTranslation.title}
                  onChange={(e) => {
                    updateCurrentTranslation({ title: e.target.value });
                    clearError(`${activeLangTab}.title`);
                  }}
                  className={cn(
                    "h-9 text-xs bg-slate-50/50 border-slate-200 focus-visible:ring-blue-500",
                    errors[`${activeLangTab}.title`] &&
                      "border-rose-500 ring-1 ring-rose-500/30 bg-rose-50/20"
                  )}
                />
                {errors[`${activeLangTab}.title`] && (
                  <p className="text-[11px] font-medium text-rose-500 mt-1">
                    {errors[`${activeLangTab}.title`]}
                  </p>
                )}
              </div>

              {/* Slug & Focus Keyword */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    URL Slug (Optional)
                  </Label>
                  <Input
                    placeholder="e.g. 10-must-visit-landmarks"
                    value={currentTranslation.slug}
                    onChange={(e) => {
                      updateCurrentTranslation({ slug: e.target.value });
                      clearError(`${activeLangTab}.slug`);
                    }}
                    className={cn(
                      "h-9 text-xs bg-slate-50/50 border-slate-200 font-mono",
                      errors[`${activeLangTab}.slug`] &&
                        "border-rose-500 ring-1 ring-rose-500/30 bg-rose-50/20"
                    )}
                  />
                  {errors[`${activeLangTab}.slug`] ? (
                    <p className="text-[11px] font-medium text-rose-500 mt-1">
                      {errors[`${activeLangTab}.slug`]}
                    </p>
                  ) : (
                    <p className="text-[10px] text-slate-400">
                      Auto-generated from title if left empty.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Focus Keyword (SEO)
                  </Label>
                  <Input
                    placeholder="e.g. istanbul travel guide"
                    value={currentTranslation.focus_keyword}
                    onChange={(e) => {
                      updateCurrentTranslation({ focus_keyword: e.target.value });
                      clearError(`${activeLangTab}.focus_keyword`);
                    }}
                    className={cn(
                      "h-9 text-xs bg-slate-50/50 border-slate-200",
                      errors[`${activeLangTab}.focus_keyword`] &&
                        "border-rose-500 ring-1 ring-rose-500/30"
                    )}
                  />
                  {errors[`${activeLangTab}.focus_keyword`] && (
                    <p className="text-[11px] font-medium text-rose-500 mt-1">
                      {errors[`${activeLangTab}.focus_keyword`]}
                    </p>
                  )}
                </div>
              </div>

              {/* Summary / Excerpt */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Short Excerpt / Summary
                </Label>
                <Textarea
                  placeholder="Provide a compelling 1-2 sentence preview for search results and social cards..."
                  value={currentTranslation.excerpt}
                  onChange={(e) => {
                    updateCurrentTranslation({ excerpt: e.target.value });
                    clearError(`${activeLangTab}.excerpt`);
                  }}
                  rows={2}
                  maxLength={500}
                  className={cn(
                    "text-xs bg-slate-50/50 border-slate-200 resize-none focus-visible:ring-blue-500",
                    errors[`${activeLangTab}.excerpt`] &&
                      "border-rose-500 ring-1 ring-rose-500/30 bg-rose-50/20"
                  )}
                />
                {errors[`${activeLangTab}.excerpt`] && (
                  <p className="text-[11px] font-medium text-rose-500 mt-1">
                    {errors[`${activeLangTab}.excerpt`]}
                  </p>
                )}
              </div>

              {/* Article Content with Rich Text Editor & Image Support */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                  <span>Article Body & Full Content ({activeLangTab.toUpperCase()})</span>
                  <span className="text-[11px] font-normal text-slate-400">
                    Rich text editor: formatting, headings, lists & inline images supported
                  </span>
                </Label>
                <div
                  className={cn(
                    "rounded-lg transition-all",
                    errors[`${activeLangTab}.content`] &&
                      "ring-1 ring-rose-500 rounded-lg p-0.5 bg-rose-50/10"
                  )}>
                  <RichTextEditor
                    key={activeLangTab}
                    markdown={currentTranslation.content}
                    onChange={(val) => {
                      updateCurrentTranslation({ content: val });
                      clearError(`${activeLangTab}.content`);
                    }}
                    placeholder={`Write the full comprehensive guide or story in ${
                      activeLangTab === "en" ? "English" : activeLangTab === "id" ? "Indonesian" : "Turkish"
                    }... Click the Image icon on the toolbar to insert inline images!`}
                  />
                </div>
                {errors[`${activeLangTab}.content`] && (
                  <p className="text-[11px] font-medium text-rose-500 mt-1">
                    {errors[`${activeLangTab}.content`]}
                  </p>
                )}
              </div>

              {/* SEO & Metadata Accordion Section */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="flex items-center gap-2">
                  <IconSearch className="size-4 text-blue-600" />
                  <Label className="text-xs font-bold text-slate-900">
                    Search Engine Optimization (SEO) & Social Graph
                  </Label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">
                      Custom Meta Title (max 60)
                    </Label>
                    <Input
                      placeholder="e.g. Istanbul Travel Guide 2026 | Pacific Travelindo"
                      value={currentTranslation.meta_title}
                      onChange={(e) => {
                        updateCurrentTranslation({ meta_title: e.target.value });
                        clearError(`${activeLangTab}.meta_title`);
                      }}
                      maxLength={60}
                      className={cn(
                        "h-9 text-xs bg-slate-50/50 border-slate-200",
                        errors[`${activeLangTab}.meta_title`] &&
                          "border-rose-500 ring-1 ring-rose-500/30"
                      )}
                    />
                    {errors[`${activeLangTab}.meta_title`] && (
                      <p className="text-[11px] font-medium text-rose-500 mt-1">
                        {errors[`${activeLangTab}.meta_title`]}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold text-slate-700">
                        Keywords / Tags
                      </Label>
                      <span className="text-[10px] text-slate-400">
                        Press Enter or comma
                      </span>
                    </div>
                    <TagInput
                      value={currentTranslation.keywords}
                      onChange={(tags) => {
                        updateCurrentTranslation({ keywords: tags });
                        clearError(`${activeLangTab}.keywords`);
                      }}
                      placeholder="e.g. istanbul, turkey, travel guide"
                      maxTags={15}
                      error={Boolean(errors[`${activeLangTab}.keywords`])}
                    />
                    {errors[`${activeLangTab}.keywords`] && (
                      <p className="text-[11px] font-medium text-rose-500 mt-1">
                        {errors[`${activeLangTab}.keywords`]}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Custom Meta Description (max 160)
                  </Label>
                  <Textarea
                    placeholder="Brief description that appears in Google SERP results..."
                    value={currentTranslation.meta_description}
                    onChange={(e) => {
                      updateCurrentTranslation({ meta_description: e.target.value });
                      clearError(`${activeLangTab}.meta_description`);
                    }}
                    rows={2}
                    maxLength={160}
                    className={cn(
                      "text-xs bg-slate-50/50 border-slate-200 resize-none",
                      errors[`${activeLangTab}.meta_description`] &&
                        "border-rose-500 ring-1 ring-rose-500/30"
                    )}
                  />
                  {errors[`${activeLangTab}.meta_description`] && (
                    <p className="text-[11px] font-medium text-rose-500 mt-1">
                      {errors[`${activeLangTab}.meta_description`]}
                    </p>
                  )}
                </div>
              </div>

              {/* FAQ Section */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <IconHelpCircle className="size-4 text-blue-600" />
                    <Label className="text-xs font-bold text-slate-900">
                      Frequently Asked Questions (FAQ Accordions)
                    </Label>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleAddFaq}
                    className="h-7 text-[11px] font-semibold text-blue-600 hover:bg-blue-50 gap-1">
                    <IconPlus className="size-3" /> Add FAQ Item
                  </Button>
                </div>

                {currentTranslation.faq.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">
                    No FAQs added yet for {activeLangTab.toUpperCase()}. Click "+ Add FAQ Item" to include structured schema questions.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {currentTranslation.faq.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-slate-200 bg-slate-50/40 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-700">
                            FAQ #{idx + 1}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveFaq(idx)}
                            className="size-6 text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                            <IconTrash className="size-3.5" />
                          </Button>
                        </div>
                        <div className="space-y-1">
                          <Input
                            placeholder="Question, e.g. What is the best season to visit?"
                            value={item.question}
                            onChange={(e) => {
                              handleUpdateFaq(idx, "question", e.target.value);
                              clearError(`${activeLangTab}.faq.${idx}.question`);
                            }}
                            className={cn(
                              "h-8 text-xs bg-white border-slate-200",
                              errors[`${activeLangTab}.faq.${idx}.question`] &&
                                "border-rose-500 ring-1 ring-rose-500/30"
                            )}
                          />
                          {errors[`${activeLangTab}.faq.${idx}.question`] && (
                            <p className="text-[10px] font-medium text-rose-500">
                              {errors[`${activeLangTab}.faq.${idx}.question`]}
                            </p>
                          )}
                        </div>
                        <div className="space-y-1">
                          <Textarea
                            placeholder="Answer, e.g. Spring (April-May) and Autumn (September-October) offer the mildest weather..."
                            value={item.answer}
                            onChange={(e) => {
                              handleUpdateFaq(idx, "answer", e.target.value);
                              clearError(`${activeLangTab}.faq.${idx}.answer`);
                            }}
                            rows={2}
                            className={cn(
                              "text-xs bg-white border-slate-200 resize-none",
                              errors[`${activeLangTab}.faq.${idx}.answer`] &&
                                "border-rose-500 ring-1 ring-rose-500/30"
                            )}
                          />
                          {errors[`${activeLangTab}.faq.${idx}.answer`] && (
                            <p className="text-[10px] font-medium text-rose-500">
                              {errors[`${activeLangTab}.faq.${idx}.answer`]}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
