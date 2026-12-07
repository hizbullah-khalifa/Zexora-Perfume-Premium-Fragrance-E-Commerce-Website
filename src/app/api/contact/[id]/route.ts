import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, saveKvState } from "@/lib/kv-store";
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

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const msg = state.messages.find((m) => m.id === id);
      if (!msg) return NextResponse.json({ error: "Not found" }, { status: 404 });
      msg.status = status;
      await saveKvState(state);
      return NextResponse.json({ message: msg });
    }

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
