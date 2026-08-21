import { notFound } from "next/navigation";
import { DocPage } from "@/components/doc-page";
import { ARTICLES, getArticle } from "@/lib/articles";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  return (
    <DocPage title={article.title}>
      <p className="text-base font-semibold text-primary md:text-lg">{article.lead}</p>
      {article.paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </DocPage>
  );
}
