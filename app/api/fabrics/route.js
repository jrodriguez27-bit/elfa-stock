import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, getSession } from "@/lib/auth";

// GET /api/fabrics — list all fabrics (approved customers + admin)
export async function GET(req) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const includeGone = searchParams.get("gone") === "true";

  const fabrics = await prisma.fabric.findMany({
    where: includeGone ? {} : { gone: false },
    include: { colors: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ fabrics });
}

// POST /api/fabrics — create fabric (admin only)
export async function POST(req) {
  try {
    await requireAdmin();
    const data = await req.json();
    const { design, type, composition, weight, width, price, description, colors } = data;

    const fabric = await prisma.fabric.create({
      data: {
        design, type, composition, weight, width,
        price: parseFloat(price),
        description: description || null,
        colors: {
          create: (colors || []).map(c => ({
            name: c.name,
            hex: c.hex,
            available: parseInt(c.available) || 0,
            imageUrl: c.imageUrl || null,
          })),
        },
      },
      include: { colors: true },
    });

    return NextResponse.json({ fabric }, { status: 201 });
  } catch (err) {
    if (err.message === "Unauthorized" || err.message === "Forbidden") {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
