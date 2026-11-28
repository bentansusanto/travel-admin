import { generateMeta } from "@/lib/utils";
import ArticleForm from "@/modules/Articles/ArticleForm";
import { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return generateMeta({
    title: "Create Article",
    description: "Write and publish a new travel guide, story, or destination article.",
  });
}

export default function CreateArticlePage() {
  return <ArticleForm />;
}
