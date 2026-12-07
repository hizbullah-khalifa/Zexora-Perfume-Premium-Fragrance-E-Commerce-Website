import fs from "fs";
import net from "net";
import path from "path";
import { spawn, spawnSync } from "child_process";

const ROOT = process.cwd();
const ENV_PATH = path.join(ROOT, ".env");

function loadEnv() {
  if (!fs.existsSync(ENV_PATH)) return;
  const lines = fs.readFileSync(ENV_PATH, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function isPortOpen(host, port) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1000);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function waitForPort(host, port, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await isPortOpen(host, port)) return true;
    await new Promise((r) => setTimeout(r, 800));
  }
  return false;
}

async function main() {
  loadEnv();
  const dbUrl = process.env.DATABASE_URL || "";
  const isLocalPrismaDev =
    dbUrl.includes("127.0.0.1:51214") || dbUrl.includes("localhost:51214");

  let dbProcess = null;

  if (isLocalPrismaDev) {
    const alreadyUp = await isPortOpen("127.0.0.1", 51214);
    if (!alreadyUp) {
      console.log("[ZEXORA] Local PostgreSQL (port 51214) is offline. Starting Prisma Dev...");
      const tempPrisma = path.join(
        process.env.LOCALAPPDATA || "",
        "Temp",
        "@prisma"
      );
      if (process.env.LOCALAPPDATA && fs.existsSync(tempPrisma)) {
        try {
          const entries = fs.readdirSync(tempPrisma);
          for (const entry of entries) {
            const pgliteCheck = path.join(
              tempPrisma,
              entry,
              "node_modules",
              "@electric-sql",
              "pglite",
              "index.js"
            );
            if (!fs.existsSync(pgliteCheck)) {
              fs.rmSync(tempPrisma, { recursive: true, force: true });
              break;
            }
          }
        } catch {
          // ignore temp check errors
        }
      }

      dbProcess = spawn(
        process.platform === "win32" ? "npx.cmd" : "npx",
        [
          "prisma",
          "dev",
          "-n",
          "zexora-perfume",
          "--port",
          "51212",
          "--db-port",
          "51214",
          "--shadow-db-port",
          "51215",
        ],
        { stdio: "inherit", shell: process.platform === "win32" }
      );

      const ready = await waitForPort("127.0.0.1", 51214, 60000);
      if (!ready) {
        console.error("[ZEXORA] Timed out waiting for local PostgreSQL on port 51214.");
        process.exit(1);
      }
      console.log("[ZEXORA] Local PostgreSQL is ready on 127.0.0.1:51214.");
    }

    // Ensure schema & seed exist if DB was freshly initialized (e.g., after PG upgrade)
    const check = spawnSync(
      process.execPath,
      [
        "-e",
        `const { PrismaClient } = require('@prisma/client'); const p = new PrismaClient(); p.product.count().then(c => process.exit(c > 0 ? 0 : 2)).catch(() => process.exit(3));`,
      ],
      { env: process.env, stdio: "ignore" }
    );

    if (check.status !== 0) {
      console.log("[ZEXORA] Syncing schema & seeding ZEXORA Pakistan (PKR) catalog...");
      spawnSync(
        process.platform === "win32" ? "npx.cmd" : "npx",
        ["prisma", "db", "push", "--accept-data-loss"],
        { stdio: "inherit", shell: process.platform === "win32" }
      );
      spawnSync(
        process.platform === "win32" ? "npx.cmd" : "npx",
        ["tsx", "prisma/seed.ts"],
        { stdio: "inherit", shell: process.platform === "win32" }
      );
    }
  }

  console.log("[ZEXORA] Launching Next.js dev server...");
  const nextProc = spawn(
    process.platform === "win32" ? "npx.cmd" : "npx",
    ["next", "dev"],
    { stdio: "inherit", shell: process.platform === "win32" }
  );

  const shutdown = () => {
    if (nextProc && !nextProc.killed) nextProc.kill();
    if (dbProcess && !dbProcess.killed) dbProcess.kill();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  nextProc.on("exit", (code) => {
    if (dbProcess && !dbProcess.killed) dbProcess.kill();
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
