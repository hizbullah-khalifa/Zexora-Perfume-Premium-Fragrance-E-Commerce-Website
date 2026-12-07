import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { uploadImageAsset } from "@/lib/storage";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await req.formData();
    const files = formData.getAll("file").filter((v): v is File => v instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Please attach at least one image file." },
        { status: 400 }
      );
    }

    const results = [];
    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: `Unsupported file type: ${file.type}. Use JPG, PNG, WebP, or AVIF.` },
          { status: 400 }
        );
      }
      if (file.size > MAX_SIZE_BYTES) {
        return NextResponse.json(
          { error: `File ${file.name} exceeds 10MB limit.` },
          { status: 400 }
        );
      }
      const uploaded = await uploadImageAsset(file);
      results.push(uploaded);
    }

    return NextResponse.json({
      url: results[0].url,
      files: results,
    });
  } catch (error) {
    console.error("Upload failed:", error);
    return NextResponse.json(
      { error: "Failed to upload image asset." },
      { status: 500 }
    );
  }
}
