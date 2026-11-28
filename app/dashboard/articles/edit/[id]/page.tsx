import { generateMeta } from "@/lib/utils";
import EditArticleView from "@/modules/Articles/EditArticleView";
import { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return generateMeta({
    title: "Edit Article",
    description: "Update article details, localized content, SEO metadata, and media.",
  });
}

export default function EditArticlePage() {
  return <EditArticleView />;
}
