import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// GET /api/users — list all customers (admin only)
export async function GET() {
  try {
    await requireAdmin();
    const users = await prisma.user.findMany({
      where: { role: "customer" },
      select: {
        id: true, email: true, name: true, company: true, country: true,
        phone: true, whatsapp: true, companyType: true, volume: true,
        status: true, tier: true, createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ users });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 403 });
  }
}
