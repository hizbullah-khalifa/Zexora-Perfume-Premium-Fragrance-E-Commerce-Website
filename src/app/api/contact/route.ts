import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, saveKvState } from "@/lib/kv-store";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      return NextResponse.json({ messages: state.messages });
    }
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ messages });
  } catch (error) {
    console.error("GET /api/contact error:", error);
    return NextResponse.json({ error: "Failed to load inquiries." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = body.phone ? String(body.phone).trim() : null;
    const subject = String(body.subject || "Fragrance Concierge Inquiry").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const created = {
        id: `msg-${Date.now()}`,
        name,
        email,
        phone,
        subject,
        message,
        status: "NEW" as const,
        createdAt: new Date().toISOString(),
      };
      state.messages.unshift(created);
      await saveKvState(state);
      return NextResponse.json({ message: created }, { status: 201 });
    }

    const created = await prisma.contactMessage.create({
      data: { name, email, phone, subject, message },
    });
    return NextResponse.json({ message: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/contact error:", error);
    return NextResponse.json({ error: "Failed to send inquiry." }, { status: 500 });
  }
}
