import { NextResponse } from "next/server";
import { getCaseSections } from "@/lib/catalog";

export const revalidate = 300;

export async function GET() {
  try {
    const sections = await getCaseSections();
    return NextResponse.json({ sections });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to load cases", sections: [] },
      { status: 500 },
    );
  }
}
