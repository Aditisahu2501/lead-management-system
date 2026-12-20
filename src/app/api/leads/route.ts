import { NextRequest, NextResponse } from "next/server";
import { queryLeads } from "@/lib/leads";
import { createClient } from "@/lib/supabase/server";
import { parseLeadInput } from "@/lib/validate";

export const dynamic = "force-dynamic";

// GET /api/leads?q=&status=&sort=asc|desc&page=1
export async function GET(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sp = req.nextUrl.searchParams;
  const result = await queryLeads(supabase, {
    q: sp.get("q") ?? undefined,
    status: sp.get("status") ?? undefined,
    sort: sp.get("sort") ?? undefined,
    page: Number(sp.get("page")) || 1,
  });
  if (result.error) return NextResponse.json({ error: result.error }, { status: 500 });
  return NextResponse.json(result);
}

// POST /api/leads
export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = parseLeadInput(await req.json().catch(() => null));
  if (!parsed.value) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { data, error } = await supabase
    .from("leads")
    .insert({ ...parsed.value, user_id: user.id })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
