import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Plus, Trash2, X, Activity, Briefcase, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { JobsLayout } from "@/components/krsp/JobsLayout";
import { CATEGORY_OPTIONS, CATEGORY_TITLES, type JobCategory } from "@/lib/categories";

interface JobRow {
  id: string;
  category: JobCategory;
  title: string;
  company: string;
  location: string;
}

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — KRSP" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { user, role, loading } = useAuth();
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [stats, setStats] = useState({ jobs: 0, applications: 0 });
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    const [{ data: js }, { count: jobsCount }, { count: appsCount }] = await Promise.all([
      supabase
        .from("jobs")
        .select("id,category,title,company,location")
        .order("created_at", { ascending: false }),
      supabase.from("jobs").select("id", { count: "exact", head: true }),
      supabase.from("applications").select("id", { count: "exact", head: true }),
    ]);
    setJobs((js as JobRow[]) ?? []);
    setStats({ jobs: jobsCount ?? 0, applications: appsCount ?? 0 });
  }

  useEffect(() => {
    if (role !== "admin") return;
    void load();
  }, [role]);

  async function handleDelete(id: string) {
    if (!confirm("Delete this job? This cannot be undone.")) return;
    setBusyId(id);
    const { error } = await supabase.from("jobs").delete().eq("id", id);
    setBusyId(null);
    if (error) return toast.error(error.message);
    toast.success("Job deleted");
    setJobs((prev) => prev.filter((j) => j.id !== id));
    setStats((s) => ({ ...s, jobs: Math.max(0, s.jobs - 1) }));
  }

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (role !== "admin")
    return (
      <JobsLayout title="Admin">
        <p className="text-destructive font-semibold">Access denied. Admins only.</p>
      </JobsLayout>
    );

  const cards = [
    {
      label: "Total Postings",
      value: stats.jobs,
      icon: Briefcase,
      gradient: "linear-gradient(135deg, #2F7D6D 0%, #5FB58C 100%)",
    },
    {
      label: "Active Applications",
      value: stats.applications,
      icon: Users,
      gradient: "linear-gradient(135deg, #3F9B85 0%, #4CAF88 100%)",
    },
    {
      label: "System Health",
      value: "Healthy",
      icon: Activity,
      gradient: "linear-gradient(135deg, #5FB58C 0%, #2F7D6D 100%)",
    },
  ];

  return (
    <JobsLayout title="Admin Dashboard">
      {/* Analytics cards */}
      <div className="grid sm:grid-cols-3 gap-5 mb-8">
        {cards.map((c, i) => (
          <div
            key={c.label}
            className="rounded-2xl p-6 text-white shadow-md hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300"
            style={{ background: c.gradient, animation: `fade-in 0.4s ease ${i * 80}ms both` }}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold opacity-90">{c.label}</p>
              <c.icon className="size-5 opacity-90" />
            </div>
            <p className="text-3xl font-extrabold">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Jobs table */}
      <div className="rounded-2xl bg-white shadow-sm overflow-hidden border border-mint/30">
        <div className="px-6 py-4 bg-teal text-white font-bold">All Job Postings</div>
        {jobs.length === 0 ? (
          <p className="p-6 text-muted-foreground italic">No jobs in the database.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-mint/20 text-teal">
                <tr>
                  <th className="text-left px-4 py-3 font-bold">Domain</th>
                  <th className="text-left px-4 py-3 font-bold">Title</th>
                  <th className="text-left px-4 py-3 font-bold">Company</th>
                  <th className="text-left px-4 py-3 font-bold">Location</th>
                  <th className="text-right px-4 py-3 font-bold">Action</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((j, i) => (
                  <tr
                    key={j.id}
                    className="border-t border-mint/20 hover:bg-mint/5 transition-colors"
                    style={{ animation: `fade-in 0.3s ease ${i * 30}ms both` }}
                  >
                    <td className="px-4 py-3">
                      <span className="inline-block bg-teal/10 text-teal px-2 py-0.5 rounded-full text-xs font-semibold">
                        {CATEGORY_TITLES[j.category]}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold">{j.title}</td>
                    <td className="px-4 py-3">{j.company}</td>
                    <td className="px-4 py-3">{j.location}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(j.id)}
                        disabled={busyId === j.id}
                        className="inline-flex items-center gap-1 text-destructive hover:bg-destructive/10 rounded-lg px-3 py-1.5 transition disabled:opacity-50"
                      >
                        <Trash2 className="size-4" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-8 right-8 z-40 bg-teal text-white rounded-full shadow-xl hover:scale-110 transition-transform duration-200 size-14 flex items-center justify-center"
        aria-label="Add new job"
      >
        <Plus className="size-7" />
      </button>

      {open && <AddJobModal onClose={() => setOpen(false)} onCreated={load} userId={user.id} />}
    </JobsLayout>
  );
}

function AddJobModal({
  onClose,
  onCreated,
  userId,
}: {
  onClose: () => void;
  onCreated: () => void;
  userId: string;
}) {
  const [form, setForm] = useState({
    category: "biomedical" as JobCategory,
    title: "",
    company: "",
    location: "",
    description: "",
    salary: "",
  });
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const title = form.title.trim();
    const company = form.company.trim();
    const location = form.location.trim();
    const description = form.description.trim();
    if (!title || !company || !location || !description) {
      toast.error("All fields except salary are required");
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
      salary: form.salary.trim() || null,
      recruiter_id: userId,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Job added");
    onCreated();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-[fade-in_0.2s_ease]"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-[scale-in_0.2s_ease]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-teal text-white px-6 py-4 flex items-center justify-between">
          <h2 className="font-bold text-lg">Add New Job</h2>
          <button onClick={onClose} className="hover:bg-white/10 rounded-full p-1 transition">
            <X className="size-5" />
          </button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          <Field label="Domain">
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as JobCategory })}
              className="w-full h-10 rounded-lg border border-mint/40 px-3 bg-white focus:outline-none focus:ring-2 focus:ring-teal"
            >
              {CATEGORY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Title">
            <input
              value={form.title}
              maxLength={200}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full h-10 rounded-lg border border-mint/40 px-3 focus:outline-none focus:ring-2 focus:ring-teal"
              required
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Company">
              <input
                value={form.company}
                maxLength={200}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full h-10 rounded-lg border border-mint/40 px-3 focus:outline-none focus:ring-2 focus:ring-teal"
                required
              />
            </Field>
            <Field label="Location">
              <input
                value={form.location}
                maxLength={200}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full h-10 rounded-lg border border-mint/40 px-3 focus:outline-none focus:ring-2 focus:ring-teal"
                required
              />
            </Field>
          </div>
          <Field label="Salary (optional)">
            <input
              value={form.salary}
              maxLength={50}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
              placeholder="e.g. 500000"
              className="w-full h-10 rounded-lg border border-mint/40 px-3 focus:outline-none focus:ring-2 focus:ring-teal"
            />
          </Field>
          <Field label="Description">
            <textarea
              value={form.description}
              maxLength={2000}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className="w-full rounded-lg border border-mint/40 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal resize-none"
              required
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-mint/40 hover:bg-mint/10 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 rounded-lg bg-teal text-white font-bold hover:scale-105 transition disabled:opacity-60"
            >
              {busy ? "Saving…" : "Add Job"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-teal mb-1 uppercase tracking-wide">{label}</span>
      {children}
    </label>
  );
}
