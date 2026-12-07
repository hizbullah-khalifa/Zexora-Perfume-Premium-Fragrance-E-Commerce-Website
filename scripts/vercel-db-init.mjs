import { execSync } from "child_process";

function main() {
  const dbUrl = (process.env.DATABASE_URL || "").trim();
  if (!dbUrl) {
    console.log("[ZEXORA BUILD] No DATABASE_URL configured; skipping Postgres push/seed (will use Upstash KV / fallback).");
    return;
  }

  // Skip during local build if prisma dev isn't running unless explicitly on CI/Vercel or reachable
  try {
    console.log("[ZEXORA BUILD] DATABASE_URL detected. Syncing Prisma schema...");
    execSync("npx prisma db push --accept-data-loss", { stdio: "inherit" });

    // Seed only if Product table is empty
    const checkCmd =
      'node -e "const { PrismaClient } = require(\'@prisma/client\'); const p = new PrismaClient(); p.product.count().then(c => process.exit(c > 0 ? 0 : 2)).catch(() => process.exit(2));"';
    let needsSeed = false;
    try {
      execSync(checkCmd, { stdio: "ignore" });
    } catch {
      needsSeed = true;
    }

    if (needsSeed) {
      console.log("[ZEXORA BUILD] Empty database detected. Seeding ZEXORA catalog...");
      execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
    }
  } catch (err) {
    console.warn("[ZEXORA BUILD] Warning during DB init:", err instanceof Error ? err.message : err);
  }
}

main();
