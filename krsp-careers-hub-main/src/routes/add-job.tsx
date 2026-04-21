import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Logo } from "@/components/krsp/Logo";
import { CATEGORY_OPTIONS, type JobCategory } from "@/lib/categories";

export const Route = createFileRoute("/add-job")({
  head: () => ({ meta: [{ title: "Add Job — KRSP" }] }),
  component: AddJobPage,
});

function AddJobPage() {
  const navigate = useNavigate();
  const { user, role, loading } = useAuth();
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [salary, setSalary] = useState("");
  const [category, setCategory] = useState<JobCategory | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const domainRef = useRef<HTMLDivElement>(null);

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (role && role !== "recruiter") return <Navigate to="/jobs/$category" params={{ category: "biomedical" }} />;

  function scrollToDomain() {
    domainRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title || !location || !company || !description) {
      toast.error("Please fill all fields");
      return;
    }
    if (!category) {
      toast.error("Please pick a domain for this job");
      scrollToDomain();
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("jobs").insert({
      title, location, company, description,
      salary: salary || null,
      category,
      recruiter_id: user!.id,
    });
    setSubmitting(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Job posted!");
    navigate({ to: "/jobs/$category", params: { category } });
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[1fr_280px] bg-background">
      <form onSubmit={handleSubmit} className="p-8 sm:p-12 space-y-6 animate-[fade-in_0.3s_ease]">
        <Field label="JOB ROLE" value={title} onChange={setTitle} />
        <Field label="LOCATION" value={location} onChange={setLocation} />
        <Field label="COMPANY" value={company} onChange={setCompany} />
        <Field label="SALARY (optional)" value={salary} onChange={setSalary} />
        <div>
          <label className="block font-extrabold text-teal text-lg mb-2">DESCRIPTION</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="w-full rounded-2xl bg-white border-2 border-border-green px-4 py-3 outline-none focus:ring-2 focus:ring-mint"
          />
        </div>

        <div ref={domainRef} className="pt-4">
          <label className="block font-extrabold text-teal text-lg mb-3">
            DOMAIN <span className="text-sm font-medium italic text-mint">(pick one)</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {CATEGORY_OPTIONS.map((c) => (
              <button
                type="button"
                key={c.value}
                onClick={() => setCategory(c.value)}
                className={`rounded-2xl px-4 py-3 font-bold border-2 transition-all duration-200 hover:scale-[1.04] ${
                  category === c.value
                    ? "bg-teal text-white border-teal shadow-lg"
                    : "bg-white text-teal border-border-green"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-teal text-white font-extrabold py-4 text-lg hover:scale-[1.01] transition disabled:opacity-60"
        >
          {submitting ? "Posting…" : "Post Job"}
        </button>
      </form>

      <aside className="hidden lg:flex bg-teal text-white flex-col items-center justify-between py-8 px-6">
        <div className="flex items-center gap-2">
          <Logo className="text-2xl" />
          <span className="font-bold text-lg" style={{ fontFamily: "Georgia, serif" }}>KRSP</span>
        </div>
        <button
          type="button"
          onClick={scrollToDomain}
          className="bg-mint/30 hover:bg-mint/50 rounded-2xl px-10 py-16 text-6xl font-extrabold leading-none transition hover:scale-105"
        >
          ADD<br />JOB
        </button>
        <span />
      </aside>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block font-extrabold text-teal text-lg mb-2">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl bg-white border-2 border-border-green px-4 py-3 outline-none focus:ring-2 focus:ring-mint"
      />
    </div>
  );
}
