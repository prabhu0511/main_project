import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { JobsLayout } from "@/components/krsp/JobsLayout";
import { JobCard, type JobRow } from "@/components/krsp/JobCard";
import { TrendingUp } from "lucide-react";

export const Route = createFileRoute("/trending")({
  head: () => ({ meta: [{ title: "Trending Jobs — KRSP" }] }),
  component: TrendingPage,
});

function TrendingPage() {
  const { user, role, loading } = useAuth();
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [applied, setApplied] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const [{ data: jb }, { data: ap }] = await Promise.all([
        supabase
          .from("jobs")
          .select("id,title,company,location,description,salary")
          .order("created_at", { ascending: false })
          .limit(10),
        role === "student"
          ? supabase.from("applications").select("job_id").eq("student_id", user.id)
          : Promise.resolve({ data: [] as { job_id: string }[] }),
      ]);
      setJobs((jb as JobRow[]) ?? []);
      setApplied(new Set((ap ?? []).map((a) => a.job_id)));
    })();
  }, [user?.id, role]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;

  return (
    <JobsLayout title="Trending Jobs">
      <div className="flex items-center gap-2 mb-6 text-teal">
        <TrendingUp className="size-5" />
        <p className="font-semibold italic">Top 10 most recent listings across all categories</p>
      </div>
      {jobs.length === 0 ? (
        <p className="text-muted-foreground italic">No trending jobs yet.</p>
      ) : (
        <div className="space-y-5">
          {jobs.map((j, i) => (
            <div
              key={j.id}
              style={{ animation: `fade-in 0.4s ease ${i * 60}ms both` }}
            >
              <JobCard
                index={i + 1}
                job={j}
                applied={applied.has(j.id)}
                onApplied={() => setApplied((s) => new Set(s).add(j.id))}
                userId={user.id}
                canApply={role === "student"}
              />
            </div>
          ))}
        </div>
      )}
    </JobsLayout>
  );
}
