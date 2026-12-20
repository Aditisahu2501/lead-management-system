import LeadForm from "@/components/LeadForm";

export default function NewLeadPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold">Add lead</h1>
      <LeadForm />
    </div>
  );
}
