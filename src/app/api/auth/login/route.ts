import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState } from "@/lib/kv-store";
import { ADMIN_COOKIE_NAME, signAdminToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    let userPayload: { id: string; email: string; name: string; role: string } | null = null;

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      if (email === "admin@zexora.com") {
        const isValid = await bcrypt.compare(password, state.adminPasswordHash);
        if (isValid) {
          userPayload = {
            id: "admin-kv-1",
            email: "admin@zexora.com",
            name: "Hizbullah Khalifa",
            role: "ADMIN",
          };
        }
      }
    } else {
      const user = await prisma.user.findUnique({ where: { email } });
      if (user && (user.role === "ADMIN" || user.role === "EDITOR")) {
        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (isValid) {
          userPayload = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          };
        }
      }
    }

    if (!userPayload) {
      return NextResponse.json(
        { error: "Invalid administrator credentials." },
        { status: 401 }
      );
    }

    const token = await signAdminToken({
      userId: userPayload.id,
      email: userPayload.email,
      name: userPayload.name,
      role: userPayload.role,
    });

    const response = NextResponse.json({ user: userPayload });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Authentication service unavailable." },
      { status: 500 }
    );
  }
}
