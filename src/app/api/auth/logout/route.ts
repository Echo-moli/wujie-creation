import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { clearSessionCookie, destroySession, SESSION_COOKIE_NAME } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST() {
  const db = await getDb();
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (db && rawToken) {
    try {
      await destroySession(db, rawToken);
    } catch {}
  }

  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
