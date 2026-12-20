import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseLeadInput } from "@/lib/validate";
import { STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";
type Ctx = { params: { id: string } };

async function authed() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

// GET /api/leads/:id
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { supabase, user } = await authed();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data } = await supabase.from("leads").select("*").eq("id", params.id).maybeSingle();
  if (!data) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  return NextResponse.json(data);
}

// PUT /api/leads/:id
export async function PUT(req: NextRequest, { params }: Ctx) {
  const { supabase, user } = await authed();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = parseLeadInput(await req.json().catch(() => null));
  if (!parsed.value) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { data, error } = await supabase.from("leads").update(parsed.value).eq("id", params.id).select().maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  return NextResponse.json(data);
}

// DELETE /api/leads/:id
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { supabase, user } = await authed();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase.from("leads").delete().eq("id", params.id).select("id");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data?.length) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}

// PATCH /api/leads/:id  { status }  - quick status change
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { supabase, user } = await authed();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const status = body?.status;
  if (!(STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "Choose a valid status." }, { status: 400 });
  }
  const { data: current } = await supabase.from("leads").select("follow_up_date").eq("id", params.id).maybeSingle();
  if (!current) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  const update: { status: string; follow_up_date?: string } = { status };
  if (status === "Follow-up" && !current.follow_up_date) {
    update.follow_up_date = new Date(Date.now() + 86400000).toISOString().slice(0, 10); // default: tomorrow
  }
  const { data, error } = await supabase.from("leads").update(update).eq("id", params.id).select().maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}