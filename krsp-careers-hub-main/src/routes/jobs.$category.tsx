import { createFileRoute, Navigate, useParams } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { JobsLayout } from "@/components/krsp/JobsLayout";
import { type JobRow } from "@/components/krsp/JobCard";
import { CATEGORY_TITLES, type JobCategory } from "@/lib/categories";
import { toast } from "sonner";
import { MapPin, Building2, IndianRupee, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/jobs/$category")({
  head: ({ params }) => ({
    meta: [
      { title: `${CATEGORY_TITLES[(params.category as JobCategory) ?? "other"] ?? "Jobs"} — KRSP` },
    ],
  }),
  component: CategoryPage,
});

const VALID: JobCategory[] = ["biomedical", "mechanical", "agriculture", "civil", "it", "other"];

function CategoryPage() {
  const { category } = useParams({ from: "/jobs/$category" });
  const { user, role, loading } = useAuth();
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [applied, setApplied] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [fetching, setFetching] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const [successPulse, setSuccessPulse] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFetching(true);
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, category]);

  async function load() {
    const [{ data: jb }, { data: ap }] = await Promise.all([
      supabase
        .from("jobs")
        .select("id,title,company,location,description,salary")
        .eq("category", category as JobCategory)
        .order("created_at", { ascending: false }),
      role === "student"
        ? supabase.from("applications").select("job_id").eq("student_id", user!.id)
        : Promise.resolve({ data: [] as { job_id: string }[] }),
    ]);
    const list = (jb as JobRow[]) ?? [];
    setJobs(list);
    setApplied(new Set((ap ?? []).map((a) => a.job_id)));
    setSelectedId((cur) => cur && list.some((j) => j.id === cur) ? cur : list[0]?.id ?? null);
    setFetching(false);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q)
    );
  }, [jobs, search]);

  const selected = useMemo(
    () => filtered.find((j) => j.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId]
  );

  async function applyToSelected() {
    if (!selected || !user) return;
    setApplying(true);
    const { data: sess } = await supabase.auth.getSession();
    const token = sess.session?.access_token;
    const res = await fetch("/api/apply", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token ?? ""}`,
      },
      body: JSON.stringify({ jobId: selected.id }),
    });
    setApplying(false);
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({ error: "Failed to apply" }));
      toast.error(error ?? "Failed to apply");
      return;
    }
    setApplied((s) => new Set(s).add(selected.id));
    setSuccessPulse(true);
    toast.success("Application Sent");
    setTimeout(() => setSuccessPulse(false), 1400);
  }

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (!VALID.includes(category as JobCategory))
    return <Navigate to="/jobs/$category" params={{ category: "biomedical" }} />;

  const title = CATEGORY_TITLES[category as JobCategory];
  const isApplied = selected ? applied.has(selected.id) : false;

  return (
    <JobsLayout title={title} search={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-6">
        {/* LEFT — scrollable list */}
        <div className="lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto lg:pr-2 space-y-3">
          {fetching ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer rounded-xl h-28" />
            ))
          ) : filtered.length === 0 ? (
            <p className="text-muted-foreground italic">No jobs in this category yet.</p>
          ) : (
            filtered.map((j, i) => {
              const active = selected?.id === j.id;
              return (
                <button
                  key={j.id}
                  onClick={() => setSelectedId(j.id)}
                  style={{
                    animation: `stagger-up 0.45s cubic-bezier(0.23, 1, 0.32, 1) ${i * 40}ms both`,
                    willChange: "transform",
                  }}
                  className={`w-full text-left rounded-xl bg-card border transition-all p-5 ${
                    active
                      ? "border-teal shadow-md ring-2 ring-teal/20"
                      : "border-border hover:border-teal/40 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground text-base sm:text-lg truncate">
                        {j.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-0.5 flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5" /> {j.company}
                      </p>
                      <p className="text-sm text-muted-foreground mt-0.5 flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" /> {j.location}
                      </p>
                    </div>
                    {applied.has(j.id) && (
                      <span className="shrink-0 text-[10px] font-semibold bg-mint/20 text-teal rounded-full px-2 py-1 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Applied
                      </span>
                    )}
                  </div>
                  {j.salary && (
                    <p className="text-xs text-foreground/70 mt-2 flex items-center gap-1">
                      <IndianRupee className="h-3 w-3" /> {j.salary}
                    </p>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* RIGHT — sticky detail panel */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          {fetching || !selected ? (
            <div className="skeleton-shimmer rounded-2xl h-[60vh]" />
          ) : (
            <div className="relative rounded-2xl bg-card border border-border shadow-sm p-6 sm:p-8 animate-[fade-in_0.3s_ease] overflow-hidden">
              {successPulse && (
                <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
                  <div className="glass-card rounded-2xl px-8 py-6 flex items-center gap-3 animate-[scale-in_0.25s_ease] shadow-2xl">
                    <CheckCircle2 className="h-7 w-7 text-white" />
                    <span className="text-white font-bold text-lg">Application Sent</span>
                  </div>
                </div>
              )}

              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-2xl font-bold text-foreground">{selected.title}</h2>
                  <p className="text-base text-foreground/80 mt-1 flex items-center gap-1.5">
                    <Building2 className="h-4 w-4" /> {selected.company}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" /> {selected.location}
                  </p>
                </div>
                {selected.salary && (
                  <span className="shrink-0 text-sm font-semibold bg-mint/20 text-teal rounded-full px-3 py-1.5 flex items-center gap-1">
                    <IndianRupee className="h-3.5 w-3.5" /> {selected.salary}
                  </span>
                )}
              </div>

              <div className="h-px bg-border my-6" />

              <h3 className="text-sm font-semibold text-foreground mb-2 uppercase tracking-wide">
                Job Description
              </h3>
              <p className="text-foreground/80 whitespace-pre-wrap leading-relaxed">
                {selected.description}
              </p>

              {role === "student" && (
                <div className="mt-8">
                  {isApplied ? (
                    <button
                      disabled
                      className="w-full sm:w-auto bg-mint/30 text-teal font-bold rounded-xl px-6 py-3 flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="h-5 w-5" /> Application Sent
                    </button>
                  ) : (
                    <button
                      onClick={applyToSelected}
                      disabled={applying}
                      style={{ transition: "transform 0.35s cubic-bezier(0.23,1,0.32,1), box-shadow 0.35s cubic-bezier(0.23,1,0.32,1)" }}
                      className="w-full sm:w-auto bg-teal text-teal-foreground font-bold rounded-xl px-8 py-3 hover:scale-[1.02] hover:shadow-lg disabled:opacity-60"
                    >
                      {applying ? "Applying…" : "Apply Now"}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </JobsLayout>
  );
}
