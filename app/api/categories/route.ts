import { db } from "@/db";
import { categories } from "@/db/schema";
import { requireApiUser } from "@/lib/auth";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const allCategories = await db
      .select()
      .from(categories)
      .where(eq(categories.userId, auth.user.id));
    return NextResponse.json(allCategories);
  } catch {
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 60) {
      return NextResponse.json({ error: "Valid category name is required" }, { status: 400 });
    }

    const existing = await db
      .select()
      .from(categories)
      .where(and(eq(categories.userId, auth.user.id), eq(categories.name, name)))
      .limit(1);

    if (existing[0]) {
      return NextResponse.json(existing[0]);
    }

    const [newCategory] = await db
      .insert(categories)
      .values({ userId: auth.user.id, name })
      .returning();
    return NextResponse.json(newCategory);
  } catch {
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
