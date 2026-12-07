import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ContactStatus } from "@prisma/client";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const status =
      body.status && ["NEW", "READ", "REPLIED"].includes(body.status)
        ? (body.status as ContactStatus)
        : ContactStatus.READ;
    const message = await prisma.contactMessage.update({
      where: { id },
      data: { status },
    });
    return NextResponse.json({ message });
  } catch (error) {
    console.error("PATCH /api/contact/[id] error:", error);
    return NextResponse.json({ error: "Failed to update inquiry." }, { status: 500 });
  }
}
