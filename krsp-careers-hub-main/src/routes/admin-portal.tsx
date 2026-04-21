import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Plus, Trash2, X, Database, Activity, TrendingUp, LayoutDashboard, Briefcase, Inbox, Eye, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { CATEGORY_OPTIONS, CATEGORY_TITLES, type JobCategory } from "@/lib/categories";

interface JobRow {
  id: string;
  category: JobCategory;
  title: string;
  company: string;
  location: string;
}

interface AppRow {
  id: string;
  job_id: string;
  status: string;
  created_at: string;
  jobs: { title: string; company: string } | null;
}

type Tab = "dashboard" | "applications";

export const Route = createFileRoute("/admin-portal")({
  head: () => ({
    meta: [
      { title: "Admin Portal — KRSP" },
      { name: "description", content: "Private dashboard for site management." },
    ],
  }),
  component: AdminPortalPage,
});

function AdminPortalPage() {
  const { user, role, loading } = useAuth();
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [apps, setApps] = useState<AppRow[]>([]);

  async function load() {
    const [{ data: js }, { count }, { data: ap }] = await Promise.all([
      supabase
        .from("jobs")
        .select("id,category,title,company,location")
        .order("created_at", { ascending: false }),
      supabase.from("jobs").select("id", { count: "exact", head: true }),
      supabase
        .from("applications")
        .select("id,job_id,status,created_at,jobs(title,company)")
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    setJobs((js as JobRow[]) ?? []);
    setTotalJobs(count ?? 0);
    setApps((ap as unknown as AppRow[]) ?? []);
  }

  useEffect(() => {
    if (role !== "admin") return;
    void load();

    const channel = supabase
      .channel("admin-applications")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "applications" },
        async (payload) => {
          const jobId = (payload.new as { job_id: string }).job_id;
          const { data: job } = await supabase
            .from("jobs")
            .select("title,company")
            .eq("id", jobId)
            .maybeSingle();
          toast.success("New applicant!", {
            description: job ? `${job.title} @ ${job.company}` : "An application was just submitted.",
          });
          void load();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [role]);

  async function handleDelete(id: string) {
    if (!confirm("Delete this job permanently?")) return;
    setBusyId(id);
    const { error } = await supabase.from("jobs").delete().eq("id", id);
    setBusyId(null);
    if (error) return toast.error(error.message);
    toast.success("Job deleted");
    setJobs((p) => p.filter((j) => j.id !== id));
    setTotalJobs((n) => Math.max(0, n - 1));
  }

  async function handleAccept(appId: string, jobId: string) {
    if (acceptingId) return;
    setAcceptingId(appId);
    setTimeout(async () => {
      const { error } = await supabase.from("jobs").delete().eq("id", jobId);
      if (error) {
        toast.error(error.message);
        setAcceptingId(null);
        return;
      }
      toast.success("Job Filled & Removed", { description: "The posting is no longer public." });
      setApps((p) => p.filter((a) => a.id !== appId));
      setJobs((p) => p.filter((j) => j.id !== jobId));
      setTotalJobs((n) => Math.max(0, n - 1));
      setAcceptingId(null);
    }, 700);
  }

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="glass-card rounded-2xl p-8 text-white text-center max-w-md">
          <h1 className="text-2xl font-extrabold mb-2">Access denied</h1>
          <p className="opacity-80">This portal is restricted to site owners.</p>
        </div>
      </div>
    );
  }

  // Mock metrics for neon progress bars
  const metrics = [
    { label: "Total Jobs", value: totalJobs, max: Math.max(50, totalJobs), pct: Math.min(100, (totalJobs / Math.max(50, totalJobs)) * 100), neon: "#38BDF8", icon: Briefcase, display: String(totalJobs) },
    { label: "Daily Reach", value: 2840, max: 5000, pct: 57, neon: "#A78BFA", icon: TrendingUp, display: "2,840" },
    { label: "Database Health", value: 98, max: 100, pct: 98, neon: "#34D399", icon: Activity, display: "98%" },
  ];

  return (
    <div className="min-h-screen flex text-white" style={{ background: "#0F172A" }}>
      {/* Sidebar */}
      <aside
        className="w-60 shrink-0 sticky top-0 h-screen p-6 border-r"
        style={{ borderColor: "rgba(255,255,255,0.06)", background: "#0B1220" }}
      >
        <div className="flex items-center gap-2 mb-8">
          <div className="size-9 rounded-lg flex items-center justify-center" style={{ background: "#38BDF8" }}>
            <LayoutDashboard className="size-5 text-slate-900" />
          </div>
          <div>
            <p className="font-extrabold tracking-tight">Admin Portal</p>
            <p className="text-[11px] uppercase tracking-widest opacity-60">KRSP</p>
          </div>
        </div>
        <nav className="space-y-1 text-sm">
          <button
            onClick={() => setTab("dashboard")}
            className="block w-full text-left px-3 py-2 rounded-lg font-semibold transition"
            style={tab === "dashboard" ? { background: "rgba(56,189,248,0.12)", color: "#38BDF8" } : { opacity: 0.8 }}
          >
            Dashboard
          </button>
          <button
            onClick={() => setTab("applications")}
            className="w-full text-left px-3 py-2 rounded-lg font-semibold transition flex items-center gap-2"
            style={tab === "applications" ? { background: "rgba(56,189,248,0.12)", color: "#38BDF8" } : { opacity: 0.8 }}
          >
            <Inbox className="size-4" /> Applications
            {apps.length > 0 && (
              <span className="ml-auto text-[10px] font-bold rounded-full px-2 py-0.5" style={{ background: "#38BDF8", color: "#0F172A" }}>
                {apps.length}
              </span>
            )}
          </button>
          <a href="/jobs/biomedical" className="block px-3 py-2 rounded-lg opacity-80 hover:opacity-100 hover:bg-white/5 transition">
            Job Search
          </a>
          <a href="/trending" className="block px-3 py-2 rounded-lg opacity-80 hover:opacity-100 hover:bg-white/5 transition">
            Trending
          </a>
          <a href="/salary-insights" className="block px-3 py-2 rounded-lg opacity-80 hover:opacity-100 hover:bg-white/5 transition">
            Salary Insights
          </a>
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 p-8 space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {tab === "dashboard" ? "Dashboard" : "Applications"}
            </h1>
            <p className="opacity-70 mt-1">
              {tab === "dashboard"
                ? "Manage all postings and monitor system metrics."
                : "Incoming applicants from across all postings."}
            </p>
          </div>
          {tab === "dashboard" && (
            <button
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-bold text-slate-900 shadow-lg hover:scale-105 transition"
              style={{ background: "#38BDF8", boxShadow: "0 8px 30px rgba(56,189,248,0.35)" }}
            >
              <Plus className="size-4" /> Post New Job
            </button>
          )}
        </header>

        {tab === "dashboard" && (
          <>
            {/* Analytics cards */}
            <div className="grid sm:grid-cols-3 gap-6">
              {metrics.map((m, i) => (
                <div
                  key={m.label}
                  className="rounded-2xl p-6 relative overflow-hidden"
                  style={{
                    background: "rgba(30,41,59,0.7)",
                    border: `1px solid ${m.neon}55`,
                    boxShadow: `0 0 24px ${m.neon}22, inset 0 0 0 1px ${m.neon}22`,
                    animation: `stagger-up 0.5s cubic-bezier(0.23,1,0.32,1) ${i * 80}ms both`,
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold uppercase tracking-widest opacity-80">{m.label}</p>
                    <m.icon className="size-4" style={{ color: m.neon }} />
                  </div>
                  <p className="text-3xl font-extrabold mb-4">{m.display}</p>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${m.pct}%`,
                        background: `linear-gradient(90deg, ${m.neon}, ${m.neon}aa)`,
                        boxShadow: `0 0 12px ${m.neon}`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Jobs table */}
            <section
              className="rounded-2xl overflow-hidden"
              style={{ background: "rgba(30,41,59,0.6)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div className="px-6 py-4 flex items-center gap-2 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                <Database className="size-4" style={{ color: "#38BDF8" }} />
                <h2 className="font-bold">All Job Postings</h2>
                <span className="ml-auto text-xs opacity-60">{jobs.length} records</span>
              </div>
              {jobs.length === 0 ? (
                <p className="p-6 opacity-60 italic">No jobs in the database.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead style={{ background: "rgba(56,189,248,0.06)" }}>
                      <tr className="text-left">
                        <th className="px-6 py-3 font-bold uppercase tracking-wider text-xs" style={{ color: "#38BDF8" }}>Domain</th>
                        <th className="px-6 py-3 font-bold uppercase tracking-wider text-xs" style={{ color: "#38BDF8" }}>Title</th>
                        <th className="px-6 py-3 font-bold uppercase tracking-wider text-xs" style={{ color: "#38BDF8" }}>Company</th>
                        <th className="px-6 py-3 font-bold uppercase tracking-wider text-xs" style={{ color: "#38BDF8" }}>Location</th>
                        <th className="px-6 py-3 text-right font-bold uppercase tracking-wider text-xs" style={{ color: "#38BDF8" }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.map((j, i) => (
                        <tr
                          key={j.id}
                          className="border-t hover:bg-white/[0.03] transition-colors"
                          style={{
                            borderColor: "rgba(255,255,255,0.05)",
                            animation: `stagger-up 0.35s cubic-bezier(0.23,1,0.32,1) ${i * 30}ms both`,
                          }}
                        >
                          <td className="px-6 py-4">
                            <span
                              className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold"
                              style={{ background: "rgba(56,189,248,0.12)", color: "#38BDF8" }}
                            >
                              {CATEGORY_TITLES[j.category]}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-semibold">{j.title}</td>
                          <td className="px-6 py-4 opacity-90">{j.company}</td>
                          <td className="px-6 py-4 opacity-90">{j.location}</td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleDelete(j.id)}
                              disabled={busyId === j.id}
                              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition disabled:opacity-50"
                              style={{
                                background: "rgba(248,113,113,0.1)",
                                color: "#F87171",
                                border: "1px solid rgba(248,113,113,0.3)",
                              }}
                            >
                              <Trash2 className="size-3.5" />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {tab === "applications" && (
          <section
            className="rounded-2xl overflow-hidden"
            style={{ background: "rgba(30,41,59,0.6)", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            <div className="px-6 py-4 flex items-center gap-2 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
              <Inbox className="size-4" style={{ color: "#38BDF8" }} />
              <h2 className="font-bold">Recent Applications</h2>
              <span className="ml-auto text-xs opacity-60">{apps.length} total</span>
            </div>
            {apps.length === 0 ? (
              <p className="p-6 opacity-60 italic">No applications yet.</p>
            ) : (
              <ul className="divide-y" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                {apps.map((a, i) => {
                  const sliding = acceptingId === a.id;
                  return (
                    <li
                      key={a.id}
                      className={`px-6 py-4 flex items-center gap-4 hover:bg-white/[0.03] transition ${sliding ? "slide-out-row" : ""}`}
                      style={{
                        borderTop: i === 0 ? "none" : "1px solid rgba(255,255,255,0.05)",
                        animation: sliding ? undefined : `stagger-up 0.35s cubic-bezier(0.23,1,0.32,1) ${i * 25}ms both`,
                      }}
                    >
                      <div className="size-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "rgba(56,189,248,0.12)", color: "#38BDF8" }}>
                        <Briefcase className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold truncate">{a.jobs?.title ?? "Untitled job"}</p>
                        <p className="text-xs opacity-70 truncate">
                          {a.jobs?.company ?? "—"} · {new Date(a.created_at).toLocaleString()}
                        </p>
                      </div>
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                        style={{ background: "rgba(52,211,153,0.12)", color: "#34D399" }}
                      >
                        {a.status}
                      </span>
                      <button
                        onClick={() => toast.info("Review screen coming soon", { description: a.jobs?.title })}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition"
                        style={{ background: "rgba(56,189,248,0.12)", color: "#38BDF8", border: "1px solid rgba(56,189,248,0.3)" }}
                      >
                        <Eye className="size-3.5" /> Review
                      </button>
                      <button
                        onClick={() => handleAccept(a.id, a.job_id)}
                        disabled={sliding}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition disabled:opacity-60"
                        style={{ background: "rgba(52,211,153,0.12)", color: "#34D399", border: "1px solid rgba(52,211,153,0.35)" }}
                      >
                        <CheckCircle2 className="size-3.5" /> Accept Candidate
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}
      </main>

      {open && <PostJobModal onClose={() => setOpen(false)} onCreated={load} userId={user.id} />}
    </div>
  );
}

function PostJobModal({ onClose, onCreated, userId }: { onClose: () => void; onCreated: () => void; userId: string }) {
  const [form, setForm] = useState({
    category: "biomedical" as JobCategory,
    title: "",
    company: "",
    location: "",
    description: "",
  });
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const title = form.title.trim();
    const company = form.company.trim();
    const location = form.location.trim();
    const description = form.description.trim();
    if (!title || !company || !location || !description) {
      toast.error("All fields are required");
      return;
    }
    if (title.length > 200 || company.length > 200 || location.length > 200) {
      toast.error("Field too long (max 200 chars)");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("jobs").insert({
      category: form.category,
      title,
      company,
      location,
      description,
      recruiter_id: userId,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Job posted");
    onCreated();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(15,23,42,0.7)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "rgba(30,41,59,0.75)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(56,189,248,0.3)",
          boxShadow: "0 0 40px rgba(56,189,248,0.25)",
          animation: "stagger-up 0.3s cubic-bezier(0.23,1,0.32,1)",
        }}
      >
        <div className="px-6 py-4 flex items-center justify-between border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <h2 className="font-extrabold text-lg">Post New Job</h2>
          <button onClick={onClose} className="hover:bg-white/10 rounded-full p-1 transition">
            <X className="size-5" />
          </button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          <NeonField label="Domain">
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as JobCategory })}
              className="w-full h-10 rounded-lg px-3 bg-slate-900/60 border border-white/10 focus:outline-none focus:border-sky-400"
            >
              {CATEGORY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value} className="bg-slate-900">{o.label}</option>
              ))}
            </select>
          </NeonField>
          <NeonField label="Title">
            <input
              value={form.title}
              maxLength={200}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full h-10 rounded-lg px-3 bg-slate-900/60 border border-white/10 focus:outline-none focus:border-sky-400"
              required
            />
          </NeonField>
          <div className="grid grid-cols-2 gap-4">
            <NeonField label="Company">
              <input
                value={form.company}
                maxLength={200}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full h-10 rounded-lg px-3 bg-slate-900/60 border border-white/10 focus:outline-none focus:border-sky-400"
                required
              />
            </NeonField>
            <NeonField label="Location">
              <input
                value={form.location}
                maxLength={200}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full h-10 rounded-lg px-3 bg-slate-900/60 border border-white/10 focus:outline-none focus:border-sky-400"
                required
              />
            </NeonField>
          </div>
          <NeonField label="Description">
            <textarea
              value={form.description}
              maxLength={2000}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className="w-full rounded-lg px-3 py-2 bg-slate-900/60 border border-white/10 focus:outline-none focus:border-sky-400 resize-none"
              required
            />
          </NeonField>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-white/15 hover:bg-white/5 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 rounded-lg font-bold text-slate-900 hover:scale-105 transition disabled:opacity-60"
              style={{ background: "#38BDF8", boxShadow: "0 0 20px rgba(56,189,248,0.5)" }}
            >
              {busy ? "Posting…" : "Post Job"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NeonField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[11px] font-bold mb-1.5 uppercase tracking-widest" style={{ color: "#38BDF8" }}>
        {label}
      </span>
      {children}
    </label>
  );
}
