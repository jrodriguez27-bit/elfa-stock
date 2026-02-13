import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createToken, setSessionCookie } from "@/lib/auth";

export async function POST(req) {
  try {
    const data = await req.json();
    const { email, password, name, company, country, phone, whatsapp, companyType, volume } = data;

    if (!email || !password || !name || !company || !country) {
      return NextResponse.json({ error: "Required fields missing" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        password: hashed,
        name, company, country,
        phone: phone || null,
        whatsapp: whatsapp || null,
        companyType: companyType || null,
        volume: volume || null,
        role: "customer",
        status: "pending",
        tier: "new",
      },
    });

    const token = await createToken(user);
    await setSessionCookie(token);

    // TODO: Send email notification to admin about new registration
    const { password: _, ...safeUser } = user;
    return NextResponse.json({ user: safeUser }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
