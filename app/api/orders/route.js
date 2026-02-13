import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, requireAdmin, getSession } from "@/lib/auth";
import { HOLD_HOURS } from "@/lib/constants";

// GET /api/orders — list orders (own orders for customer, all for admin)
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const where = session.role === "admin" ? {} : { userId: session.id };
  const orders = await prisma.order.findMany({
    where,
    include: {
      items: { include: { fabric: true, color: true } },
      user: { select: { id: true, name: true, company: true, tier: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

// POST /api/orders — place a new order
export async function POST(req) {
  try {
    const session = await requireAuth();
    const { items } = await req.json(); // [{fabricId, colorId, quantity}]

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "No items in order" }, { status: 400 });
    }

    // Get user's current tier
    const user = await prisma.user.findUnique({ where: { id: session.id } });
    if (!user || user.status !== "approved") {
      return NextResponse.json({ error: "Account not approved" }, { status: 403 });
    }

    const tier = user.tier || "new";
    const orderStatus = tier === "new" ? "awaitingDeposit" : "confirmed";
    const shouldDeductStock = tier !== "new"; // new customers don't lock stock until deposit

    // Generate order number
    const count = await prisma.order.count();
    const orderNumber = `ORD-${String(count + 2401).padStart(4, "0")}`;

    // Process items and calculate totals
    let total = 0;
    const orderItems = [];
    const stockUpdates = [];
    const waitlistEntries = [];

    for (const item of items) {
      const color = await prisma.color.findUnique({
        where: { id: item.colorId },
        include: { fabric: true },
      });

      if (!color || color.fabric.gone) continue;

      const secured = Math.min(item.quantity, color.available);
      const waitlisted = item.quantity - secured;
      const subtotal = item.quantity * color.fabric.price;
      total += subtotal;

      orderItems.push({
        fabricId: color.fabricId,
        colorId: color.id,
        quantity: item.quantity,
        secured,
        waitlisted,
        price: color.fabric.price,
        subtotal,
      });

      // Deduct stock for verified/trusted
      if (shouldDeductStock && secured > 0) {
        stockUpdates.push({
          colorId: color.id,
          newAvailable: Math.max(0, color.available - secured),
        });
      }

      // Create waitlist entry for excess
      if (waitlisted > 0) {
        waitlistEntries.push({
          fabricId: color.fabricId,
          colorId: color.id,
          userId: user.id,
          quantity: waitlisted,
          status: "waiting",
        });
      }
    }

    // Create order with items in a transaction
    const order = await prisma.$transaction(async (tx) => {
      const ord = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          status: orderStatus,
          tier,
          total,
          holdExpires: tier === "new" ? new Date(Date.now() + HOLD_HOURS * 60 * 60 * 1000) : null,
          items: { create: orderItems },
        },
        include: { items: true },
      });

      // Deduct stock
      for (const su of stockUpdates) {
        await tx.color.update({
          where: { id: su.colorId },
          data: { available: su.newAvailable },
        });
      }

      // Create waitlist entries
      for (const wl of waitlistEntries) {
        await tx.waitlistEntry.create({
          data: { ...wl, orderId: ord.id },
        });
      }

      return ord;
    });

    // TODO: Send email/WhatsApp notifications

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Order creation error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
