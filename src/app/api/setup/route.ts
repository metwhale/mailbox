import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDatabase, initializeDatabase } from "@/lib/db";
import { hash } from "@/lib/crypto";

// Initialize database on first request
let dbInitialized = false;

function ensureDb() {
  if (!dbInitialized) {
    try {
      initializeDatabase();
      dbInitialized = true;
    } catch (e) {
      // Database might already be initialized
      dbInitialized = true;
    }
  }
  return getDatabase();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { step } = body;
    const db = ensureDb();

    switch (step) {
      case "password": {
        const { password } = body;
        if (!password || password.length < 6) {
          return NextResponse.json(
            { error: "密码至少需要6个字符" },
            { status: 400 }
          );
        }

        const passwordHash = hash(password);
        
        db.prepare(
          "INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, unixepoch())"
        ).run("system.password_hash", passwordHash);

        return NextResponse.json({ success: true });
      }

      case "basic": {
        const { appName } = body;
        if (!appName) {
          return NextResponse.json(
            { error: "请输入应用名称" },
            { status: 400 }
          );
        }

        db.prepare(
          "INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, unixepoch())"
        ).run("system.app_name", appName);

        return NextResponse.json({ success: true });
      }

      case "complete": {
        // Mark installation as complete
        db.prepare(
          "INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, unixepoch())"
        ).run("system.installed", "true");

        // Set cookie to indicate installation is complete
        const cookieStore = await cookies();
        cookieStore.set("system_installed", "true", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24 * 365, // 1 year
        });

        return NextResponse.json({ success: true });
      }

      default:
        return NextResponse.json(
          { error: "无效的步骤" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Setup error:", error);
    return NextResponse.json(
      { error: "服务器错误" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const db = ensureDb();
    
    const installed = db
      .prepare("SELECT value FROM settings WHERE key = ?")
      .get("system.installed") as { value: string } | undefined;

    return NextResponse.json({
      installed: installed?.value === "true",
    });
  } catch {
    return NextResponse.json({ installed: false });
  }
}
