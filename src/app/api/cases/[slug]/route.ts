import { NextResponse } from "next/server";
import { getCaseBySlug } from "@/lib/catalog";

export const revalidate = 300;

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  try {
    const detail = await getCaseBySlug(slug);
    if (!detail) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ case: detail });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to load case" }, { status: 500 });
  }
}
