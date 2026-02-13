import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// PATCH /api/users/:id — update user status/tier (admin only)
export async function PATCH(req, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const data = await req.json();

    const updateData = {};
    if (data.status) updateData.status = data.status;
    if (data.tier) updateData.tier = data.tier;

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: { id: true, email: true, name: true, company: true, status: true, tier: true },
    });

    // TODO: Send email notification on approval/tier change

    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 403 });
  }
}
