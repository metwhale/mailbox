import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDatabase, initializeDatabase } from "@/lib/db";
import { hash, generateToken, generateId } from "@/lib/crypto";

// Initialize database on first request
let dbInitialized = false;

function ensureDb() {
  if (!dbInitialized) {
    try {
      initializeDatabase();
      dbInitialized = true;
    } catch (e) {
      dbInitialized = true;
    }
  }
  return getDatabase();
}

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();
    const db = ensureDb();

    // Get stored password hash
    const storedHash = db
      .prepare("SELECT value FROM settings WHERE key = ?")
      .get("system.password_hash") as { value: string } | undefined;

    if (!storedHash) {
      return NextResponse.json(
        { error: "系统未初始化" },
        { status: 400 }
      );
    }

    // Verify password
    const inputHash = hash(password);
    if (inputHash !== storedHash.value) {
      return NextResponse.json(
        { error: "密码错误" },
        { status: 401 }
      );
    }

    // Create session
    const sessionId = generateId();
    const sessionToken = generateToken();
    const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7; // 7 days

    db.prepare(
      "INSERT INTO sessions (id, token, created_at, expires_at) VALUES (?, ?, unixepoch(), ?)"
    ).run(sessionId, sessionToken, expiresAt);

    // Set session cookie
    const cookieStore = await cookies();
    cookieStore.set("session_token", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "服务器错误" },
      { status: 500 }
    );
  }
}
