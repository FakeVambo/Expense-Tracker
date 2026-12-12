import { db } from "@/db";
import { shops } from "@/db/schema";
import { requireApiUser } from "@/lib/auth";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const allShops = await db
      .select()
      .from(shops)
      .where(eq(shops.userId, auth.user.id));
    return NextResponse.json(allShops);
  } catch {
    return NextResponse.json({ error: "Failed to fetch shops" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 80) {
      return NextResponse.json({ error: "Valid shop name is required" }, { status: 400 });
    }

    const existing = await db
      .select()
      .from(shops)
      .where(and(eq(shops.userId, auth.user.id), eq(shops.name, name)))
      .limit(1);

    if (existing[0]) {
      return NextResponse.json(existing[0]);
    }

    const [newShop] = await db
      .insert(shops)
      .values({ userId: auth.user.id, name })
      .returning();
    return NextResponse.json(newShop);
  } catch {
    return NextResponse.json({ error: "Failed to create shop" }, { status: 500 });
  }
}
