import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { JobsLayout } from "@/components/krsp/JobsLayout";
import { CATEGORY_TITLES, type JobCategory } from "@/lib/categories";

interface Row {
  category: JobCategory;
  count: number;
  avg: number | null;
  min: number | null;
  max: number | null;
}

function parseSalary(s: string | null): number | null {
  if (!s) return null;
  const n = parseFloat(s.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export const Route = createFileRoute("/salary-insights")({
  head: () => ({ meta: [{ title: "Salary Insights — KRSP" }] }),
  component: SalaryPage,
});

function SalaryPage() {
  const { user, loading } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const { data } = await supabase.from("jobs").select("category,salary");
      const groups = new Map<JobCategory, number[]>();
      (data ?? []).forEach((j) => {
        const v = parseSalary(j.salary);
        const arr = groups.get(j.category as JobCategory) ?? [];
        if (v !== null) arr.push(v);
        groups.set(j.category as JobCategory, arr);
      });
      const out: Row[] = (Object.keys(CATEGORY_TITLES) as JobCategory[]).map((c) => {
        const vals = groups.get(c) ?? [];
        const count = vals.length;
        return {
          category: c,
          count,
          avg: count ? vals.reduce((a, b) => a + b, 0) / count : null,
          min: count ? Math.min(...vals) : null,
          max: count ? Math.max(...vals) : null,
        };
      });
      setRows(out);
    })();
  }, [user?.id]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;

  const maxAvg = Math.max(1, ...rows.map((r) => r.avg ?? 0));

  return (
    <JobsLayout title="Salary Insights">
      <p className="italic text-teal font-semibold mb-6">
        Average salary across job categories (parsed from posted listings).
      </p>
      <div className="grid gap-4">
        {rows.map((r, i) => (
          <div
            key={r.category}
            className="rounded-2xl bg-white shadow-sm p-5 border border-mint/30"
            style={{ animation: `fade-in 0.4s ease ${i * 60}ms both` }}
          >
            <div className="flex justify-between items-baseline mb-2">
              <h3 className="font-bold text-teal text-lg">{CATEGORY_TITLES[r.category]}</h3>
              <span className="text-sm text-muted-foreground">{r.count} listing{r.count === 1 ? "" : "s"}</span>
            </div>
            <div className="h-3 rounded-full bg-mint/20 overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-r from-teal to-mint transition-[width] duration-700"
                style={{ width: `${((r.avg ?? 0) / maxAvg) * 100}%` }}
              />
            </div>
            <div className="flex gap-6 text-sm">
              <span><span className="font-semibold text-teal">Avg:</span> ₹ {r.avg ? r.avg.toLocaleString() : "—"}</span>
              <span><span className="font-semibold text-teal">Min:</span> ₹ {r.min?.toLocaleString() ?? "—"}</span>
              <span><span className="font-semibold text-teal">Max:</span> ₹ {r.max?.toLocaleString() ?? "—"}</span>
            </div>
          </div>
        ))}
      </div>
    </JobsLayout>
  );
}
