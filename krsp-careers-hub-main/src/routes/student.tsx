import { createFileRoute, Navigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { JobsLayout } from "@/components/krsp/JobsLayout";

export const Route = createFileRoute("/student")({
  head: () => ({ meta: [{ title: "Applied Jobs — KRSP" }] }),
  component: StudentDashboard,
});

interface AppRow {
  id: string;
  status: string;
  created_at: string;
  jobs: { title: string; company: string; location: string; description: string } | null;
}

function StudentDashboard() {
  const { user, loading } = useAuth();
  const [apps, setApps] = useState<AppRow[]>([]);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const { data } = await supabase
        .from("applications")
        .select("id,status,created_at,jobs(title,company,location,description)")
        .eq("student_id", user.id)
        .order("created_at", { ascending: false });
      setApps((data as unknown as AppRow[]) ?? []);
    })();
  }, [user?.id]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;

  return (
    <JobsLayout title="My Applications">
      {apps.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-border-green">
          <p className="text-teal italic">You haven't applied to any job yet.</p>
          <Link
            to="/jobs/$category"
            params={{ category: "biomedical" }}
            className="inline-block mt-4 rounded-full bg-teal text-white px-5 py-2 font-semibold hover:scale-105 transition"
          >
            Browse jobs
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map((a, i) => (
            <article
              key={a.id}
              className="bg-card-green text-white rounded-2xl px-6 py-5 transition hover:-translate-y-0.5 hover:shadow-xl"
              style={{ borderLeft: "4px solid var(--border-green)" }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-extrabold text-lg">
                    {i + 1}. {a.jobs?.title ?? "Job"}
                  </h3>
                  <p className="font-bold text-sm">
                    Company: <span className="font-medium">{a.jobs?.company}</span>
                  </p>
                  <p className="font-bold text-sm">
                    Location: <span className="font-medium">{a.jobs?.location}</span>
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-white text-teal px-3 py-1 text-xs font-bold uppercase">
                  {a.status}
                </span>
              </div>
              <p className="italic text-sm mt-2 line-clamp-2">{a.jobs?.description}</p>
            </article>
          ))}
        </div>
      )}
    </JobsLayout>
  );
}
