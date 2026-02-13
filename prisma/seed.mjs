// Database seed script — creates admin user + sample data
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Elfa Stock Platform database...");

  // Admin user
  const adminPw = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@elfa.com" },
    update: {},
    create: {
      email: "admin@elfa.com",
      password: adminPw,
      name: "Elfa Admin",
      company: "Elfa International, Inc.",
      country: "USA",
      role: "admin",
      status: "approved",
      tier: "trusted",
    },
  });

  // Sample verified customer
  const buyerPw = await bcrypt.hash("buyer123", 12);
  const buyer = await prisma.user.upsert({
    where: { email: "buyer@demo.com" },
    update: {},
    create: {
      email: "buyer@demo.com",
      password: buyerPw,
      name: "Marco Rossi",
      company: "Rossi Furniture SRL",
      country: "Italy",
      role: "customer",
      status: "approved",
      tier: "verified",
      companyType: "manufacturer",
      volume: "25000",
      phone: "+39 02 1234567",
      whatsapp: "+39 345 6789012",
    },
  });

  // Sample trusted customer
  const trustedPw = await bcrypt.hash("trusted123", 12);
  await prisma.user.upsert({
    where: { email: "trusted@demo.com" },
    update: {},
    create: {
      email: "trusted@demo.com",
      password: trustedPw,
      name: "James Okonkwo",
      company: "Lagos Furniture Co.",
      country: "Nigeria",
      role: "customer",
      status: "approved",
      tier: "trusted",
      companyType: "manufacturer",
      volume: "40000",
      phone: "+234 1 2345678",
      whatsapp: "+234 801 2345678",
    },
  });

  // Sample fabrics
  const fabrics = [
    { design: "MILANO", type: "Chenille", composition: "85% Polyester, 15% Viscose", weight: "380 GSM", width: "140 cm", price: 1.35, description: "Luxurious chenille with a velvety hand feel, ideal for premium upholstery.",
      colors: [{ name: "Ivory", hex: "#F5F0E8", available: 45000 }, { name: "Charcoal", hex: "#3D3D3D", available: 32000 }, { name: "Sage", hex: "#9CAF88", available: 28000 }, { name: "Burgundy", hex: "#722F37", available: 15000 }] },
    { design: "TORINO", type: "Woven Plain", composition: "100% Polyester", weight: "320 GSM", width: "140 cm", price: 1.10, description: "Durable plain weave with a soft texture, perfect for high-traffic furniture.",
      colors: [{ name: "Sand", hex: "#D4C5A9", available: 52000 }, { name: "Ocean Blue", hex: "#1E6091", available: 38000 }, { name: "Silver", hex: "#A8A8A8", available: 41000 }] },
    { design: "VENEZIA", type: "Jacquard", composition: "70% Polyester, 30% Cotton", weight: "400 GSM", width: "140 cm", price: 1.45, description: "Intricate jacquard patterns woven with exceptional detail.",
      colors: [{ name: "Gold/Cream", hex: "#C5A04E", available: 22000 }, { name: "Blue/Silver", hex: "#4A6FA5", available: 18000 }] },
    { design: "COMO", type: "Velvet", composition: "100% Polyester", weight: "350 GSM", width: "140 cm", price: 1.40, description: "Plush velvet with a rich sheen, adding elegance to any piece.",
      colors: [{ name: "Emerald", hex: "#2D6A4F", available: 19000 }, { name: "Navy", hex: "#1B3A5C", available: 24000 }, { name: "Blush", hex: "#D4A0A0", available: 16000 }] },
    { design: "SIENA", type: "Chenille", composition: "90% Polyester, 10% Nylon", weight: "420 GSM", width: "140 cm", price: 1.38, description: "Heavy-duty chenille with rich color saturation.",
      colors: [{ name: "Terracotta", hex: "#C67D5B", available: 27000 }, { name: "Forest", hex: "#355E3B", available: 31000 }, { name: "Slate", hex: "#708090", available: 800 }] },
    { design: "NAPOLI", type: "Damask", composition: "65% Polyester, 35% Viscose", weight: "370 GSM", width: "140 cm", price: 1.42, description: "Classic damask pattern with a modern twist.",
      colors: [{ name: "Champagne", hex: "#D4C196", available: 20000 }, { name: "Ruby", hex: "#9B2335", available: 14000 }] },
    { design: "FIRENZE", type: "Herringbone", composition: "80% Polyester, 20% Linen", weight: "340 GSM", width: "140 cm", price: 1.28, description: "Sophisticated herringbone weave with natural linen blend.",
      colors: [{ name: "Oatmeal", hex: "#D2C4A5", available: 35000 }, { name: "Graphite", hex: "#4A4A4A", available: 29000 }, { name: "Denim", hex: "#5B7FA5", available: 22000 }] },
    { design: "ROMA", type: "Woven Plain", composition: "100% Olefin", weight: "300 GSM", width: "145 cm", price: 1.12, description: "Performance fabric with superior stain and fade resistance.",
      colors: [{ name: "Cloud", hex: "#E8E4DE", available: 48000 }, { name: "Espresso", hex: "#3C2415", available: 33000 }, { name: "Moss", hex: "#7A8B6F", available: 26000 }] },
  ];

  for (const fab of fabrics) {
    const { colors, ...fabricData } = fab;
    const fabric = await prisma.fabric.create({
      data: { ...fabricData, colors: { create: colors } },
    });
    console.log(`  Created fabric: ${fabric.design} (${colors.length} colors)`);
  }

  // Past offer example
  await prisma.fabric.create({
    data: {
      design: "ANKARA", type: "Kilim Weave", composition: "60% Cotton, 40% Polyester",
      weight: "360 GSM", width: "140 cm", price: 1.30, gone: true,
      description: "Bold geometric kilim patterns inspired by traditional Turkish textiles.",
      colors: { create: [{ name: "Rust/Gold", hex: "#B7592A", available: 0 }, { name: "Indigo/Cream", hex: "#3B4D82", available: 0 }] },
    },
  });

  console.log("Seed complete!");
}

main().catch(console.error).finally(() => prisma.$disconnect());
