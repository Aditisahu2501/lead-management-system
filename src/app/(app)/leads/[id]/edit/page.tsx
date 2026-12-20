import Link from "next/link";
import { notFound } from "next/navigation";
import LeadForm from "@/components/LeadForm";
import { createClient } from "@/lib/supabase/server";
import { Lead } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditLeadPage({ params }: { params: { id: string } }) {
  const { data } = await createClient().from("leads").select("*").eq("id", params.id).maybeSingle();
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/leads" className="text-sm text-slate-600 hover:text-brand">Back to leads</Link>
      <h1 className="text-2xl font-bold">Edit lead</h1>
      <LeadForm lead={data as Lead} />
    </div>
  );
}