import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// PATCH /api/orders/:id — update order status (admin)
export async function PATCH(req, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { status, action } = await req.json();

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Handle deposit confirmation
    if (action === "confirmDeposit" && order.status === "awaitingDeposit") {
      await prisma.$transaction(async (tx) => {
        // Update order status
        await tx.order.update({
          where: { id },
          data: { status: "confirmed", holdExpires: null },
        });

        // Now deduct stock (was held without deduction for new customers)
        for (const item of order.items) {
          const color = await tx.color.findUnique({ where: { id: item.colorId } });
          if (color) {
            await tx.color.update({
              where: { id: item.colorId },
              data: { available: Math.max(0, color.available - item.secured) },
            });
          }
        }
      });

      return NextResponse.json({ success: true, status: "confirmed" });
    }

    // Handle general status update
    if (status) {
      await prisma.order.update({
        where: { id },
        data: { status },
      });
      return NextResponse.json({ success: true, status });
    }

    return NextResponse.json({ error: "No action specified" }, { status: 400 });
  } catch (err) {
    if (err.message === "Unauthorized" || err.message === "Forbidden") {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
