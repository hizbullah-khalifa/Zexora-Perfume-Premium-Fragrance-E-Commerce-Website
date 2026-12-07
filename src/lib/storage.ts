import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { hasPostgresDatabase, prisma } from "./prisma";
import { hasUpstashKv, kvStoreMedia } from "./kv-store";

export const UPLOAD_DIR = process.env.VERCEL
  ? path.join("/tmp", "zexora-uploads")
  : path.join(process.cwd(), "uploads");

export interface UploadedImageResult {
  url: string;
  filename: string;
  provider: "CLOUDINARY" | "UPSTASH_KV" | "LOCAL";
  sizeBytes: number;
  mimeType: string;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export async function uploadImageAsset(file: File): Promise<UploadedImageResult> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const mimeType = file.type || "image/jpeg";
  const ext = mimeType.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "jpg";
  const safeBase =
    file.name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 40) || "zexora-asset";
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeBase}.${ext}`;

  if (isCloudinaryConfigured()) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME!;
    const apiKey = process.env.CLOUDINARY_API_KEY!;
    const apiSecret = process.env.CLOUDINARY_API_SECRET!;
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "zexora-perfume";

    const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash("sha1").update(toSign).digest("hex");

    const formData = new FormData();
    formData.append("file", new Blob([buffer], { type: mimeType }), filename);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("folder", folder);
    formData.append("signature", signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: formData }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Cloudinary upload failed: ${errText}`);
    }

    const data = (await response.json()) as { secure_url: string };
    if (hasPostgresDatabase()) {
      await prisma.mediaAsset.create({
        data: {
          filename,
          originalName: file.name,
          mimeType,
          sizeBytes: buffer.length,
          url: data.secure_url,
          provider: "CLOUDINARY",
        },
      });
    }

    return {
      url: data.secure_url,
      filename,
      provider: "CLOUDINARY",
      sizeBytes: buffer.length,
      mimeType,
    };
  }

  // Upstash KV storage when running on serverless without local persistent disk
  if (hasUpstashKv() && !hasPostgresDatabase()) {
    await kvStoreMedia(filename, mimeType, buffer.toString("base64"));
    return {
      url: `/api/media/${filename}`,
      filename,
      provider: "UPSTASH_KV",
      sizeBytes: buffer.length,
      mimeType,
    };
  }

  // Persistent local storage served via /api/media/[filename]
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const filePath = path.join(UPLOAD_DIR, filename);
  await fs.writeFile(filePath, buffer);

  const url = `/api/media/${filename}`;
  if (hasPostgresDatabase()) {
    await prisma.mediaAsset.create({
      data: {
        filename,
        originalName: file.name,
        mimeType,
        sizeBytes: buffer.length,
        url,
        provider: "LOCAL",
      },
    });
  }

  return {
    url,
    filename,
    provider: "LOCAL",
    sizeBytes: buffer.length,
    mimeType,
  };
}
