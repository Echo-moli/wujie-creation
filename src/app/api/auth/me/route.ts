import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserInteractions } from "@/lib/db";

export async function GET() {
  const { user, db } = await getCurrentUser();
  if (!user || !db) {
    return NextResponse.json(
      { user: null, likedIds: [], bookmarkedIds: [] },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const interactions = await getUserInteractions(db, user.id);
  return NextResponse.json(
    {
      user,
      likedIds: interactions.likedIds,
      bookmarkedIds: interactions.bookmarkedIds,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
