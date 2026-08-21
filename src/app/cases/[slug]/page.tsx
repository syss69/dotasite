import { notFound } from "next/navigation";
import { CaseDetailView } from "@/components/case-detail";
import { getCaseBySlug } from "@/lib/catalog";

export const revalidate = 300;

export default async function CasePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getCaseBySlug(slug).catch(() => null);
  if (!detail) notFound();
  return <CaseDetailView detail={detail} />;
}
