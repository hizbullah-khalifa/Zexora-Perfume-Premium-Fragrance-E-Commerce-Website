import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { UPLOAD_DIR } from "@/lib/storage";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { kvGetMedia } from "@/lib/kv-store";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const safeName = path.basename(filename);
    if (!safeName || safeName !== filename || safeName.includes("..")) {
      return NextResponse.json({ error: "Invalid filename." }, { status: 400 });
    }

    // Check Upstash KV media store first if available
    const kvMedia = await kvGetMedia(safeName);
    if (kvMedia) {
      const buf = Buffer.from(kvMedia.base64Data, "base64");
      return new NextResponse(buf, {
        status: 200,
        headers: {
          "Content-Type": kvMedia.mimeType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    const filePath = path.join(UPLOAD_DIR, safeName);
    const data = await fs.readFile(filePath);
    const asset = hasPostgresDatabase()
      ? await prisma.mediaAsset.findUnique({ where: { filename: safeName } })
      : null;

    const ext = path.extname(safeName).toLowerCase();
    const fallbackMime =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
        ? "image/webp"
        : ext === ".avif"
        ? "image/avif"
        : "image/jpeg";

    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": asset?.mimeType || fallbackMime,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Image not found." }, { status: 404 });
  }
}
