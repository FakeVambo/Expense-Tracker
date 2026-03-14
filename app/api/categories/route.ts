import { db } from "@/db";
import { categories } from "@/db/schema";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const allCategories = await db.select().from(categories);
    return NextResponse.json(allCategories);
    } catch {
      return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
    }
}

export async function POST(req: Request) {
  try {
    const { name } = await req.json();
    if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    
    const [newCategory] = await db.insert(categories).values({ name }).returning();
    return NextResponse.json(newCategory);
    } catch {
      return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
    }
}
