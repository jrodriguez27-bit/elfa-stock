import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, requireAdmin, getSession } from "@/lib/auth";

// GET /api/waitlist — list waitlist entries (admin sees all, customer sees own)
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const where = session.role === "admin" ? {} : { userId: session.id };
  const entries = await prisma.waitlistEntry.findMany({
    where,
    include: {
      fabric: true,
      color: true,
      user: { select: { id: true, name: true, company: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ waitlist: entries });
}

// POST /api/waitlist — add to waitlist (customer)
export async function POST(req) {
  try {
    const session = await requireAuth();
    const { fabricId, colorId, quantity } = await req.json();

    const entry = await prisma.waitlistEntry.create({
      data: {
        fabricId,
        colorId,
        userId: session.id,
        quantity: parseInt(quantity),
        status: "waiting",
      },
    });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.message === "Unauthorized" ? 401 : 500 });
  }
}
