import { execSync } from "child_process";

try {
  console.log("Step 1: Generating Prisma client...");
  execSync("npx prisma generate", { stdio: "inherit", cwd: process.cwd() });
  console.log("Prisma client generated successfully!");

  console.log("\nStep 2: Pushing schema to database...");
  execSync("npx prisma db push --force-reset --accept-data-loss", { stdio: "inherit", cwd: process.cwd() });
  console.log("Schema pushed successfully!");

  console.log("\nStep 3: Seeding database...");
  execSync("node prisma/seed.mjs", { stdio: "inherit", cwd: process.cwd() });
  console.log("Database seeded successfully!");

  console.log("\nAll done! Database is ready.");
} catch (err) {
  console.error("Error during setup:", err.message);
  process.exit(1);
}
