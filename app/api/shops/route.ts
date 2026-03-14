import { db } from "@/db";
import { shops } from "@/db/schema";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const allShops = await db.select().from(shops);
    return NextResponse.json(allShops);
    } catch {
      return NextResponse.json({ error: "Failed to fetch shops" }, { status: 500 });
    }
}

export async function POST(req: Request) {
  try {
    const { name } = await req.json();
    if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    
    const [newShop] = await db.insert(shops).values({ name }).returning();
    return NextResponse.json(newShop);
    } catch {
      return NextResponse.json({ error: "Failed to create shop" }, { status: 500 });
    }
}
