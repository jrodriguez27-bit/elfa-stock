import { execSync } from "child_process";

try {
  console.log("Generating Prisma client...");
  execSync("npx prisma generate", { stdio: "inherit", cwd: process.cwd() });

  console.log("Pushing schema to database...");
  execSync("npx prisma db push --force-reset", { stdio: "inherit", cwd: process.cwd() });

  console.log("Database schema pushed successfully!");
} catch (err) {
  console.error("Error:", err.message);
  process.exit(1);
}
