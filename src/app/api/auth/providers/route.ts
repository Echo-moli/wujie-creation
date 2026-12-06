import { NextResponse } from "next/server";
import { listProviderStatuses } from "@/lib/oauth";

export async function GET() {
  const providers = await listProviderStatuses();
  return NextResponse.json(
    { providers },
    { headers: { "Cache-Control": "no-store" } },
  );
}
