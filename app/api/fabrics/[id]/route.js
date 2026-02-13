import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// GET /api/fabrics/:id — single fabric detail
export async function GET(req, { params }) {
  const { id } = await params;
  const fabric = await prisma.fabric.findUnique({
    where: { id },
    include: { colors: true },
  });
  if (!fabric) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ fabric });
}

// PATCH /api/fabrics/:id — update fabric (admin)
export async function PATCH(req, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const data = await req.json();

    // Handle stock update for specific color
    if (data.colorId && data.available !== undefined) {
      await prisma.color.update({
        where: { id: data.colorId },
        data: { available: parseInt(data.available) },
      });
      return NextResponse.json({ success: true });
    }

    // Handle marking fabric as gone
    if (data.gone === true) {
      await prisma.fabric.update({
        where: { id },
        data: { gone: true },
      });
      // Zero out all colors
      await prisma.color.updateMany({
        where: { fabricId: id },
        data: { available: 0 },
      });
      // Expire related waitlist entries
      await prisma.waitlistEntry.updateMany({
        where: { fabricId: id, status: "waiting" },
        data: { status: "expired" },
      });
      return NextResponse.json({ success: true });
    }

    // General fabric update
    const { colors, ...fabricData } = data;
    const fabric = await prisma.fabric.update({
      where: { id },
      data: {
        ...(fabricData.design && { design: fabricData.design }),
        ...(fabricData.type && { type: fabricData.type }),
        ...(fabricData.composition && { composition: fabricData.composition }),
        ...(fabricData.weight && { weight: fabricData.weight }),
        ...(fabricData.width && { width: fabricData.width }),
        ...(fabricData.price && { price: parseFloat(fabricData.price) }),
        ...(fabricData.description !== undefined && { description: fabricData.description }),
      },
      include: { colors: true },
    });

    return NextResponse.json({ fabric });
  } catch (err) {
    if (err.message === "Unauthorized" || err.message === "Forbidden") {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
