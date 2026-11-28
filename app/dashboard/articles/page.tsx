import { generateMeta } from "@/lib/utils";
import ArticlesView from "@/modules/Articles/ArticlesView";
import { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return generateMeta({
    title: "Articles",
    description: "Manage travel articles, destination blogs, SEO guides, and multilingual stories.",
  });
}

export default function ArticlesPage() {
  return <ArticlesView />;
}
