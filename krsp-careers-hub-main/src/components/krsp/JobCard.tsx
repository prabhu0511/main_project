import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export interface JobRow {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salary: string | null;
}

export function JobCard({
  index,
  job,
  applied,
  onApplied,
  userId,
  canApply,
}: {
  index: number;
  job: JobRow;
  applied: boolean;
  onApplied?: () => void;
  userId?: string;
  canApply: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function apply() {
    if (!userId) return;
    setBusy(true);
    const { error } = await supabase.from("applications").insert({
      job_id: job.id,
      student_id: userId,
      status: "pending",
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Application submitted!");
    onApplied?.();
  }

  return (
    <article
      onClick={() => setOpen((o) => !o)}
      className="glass-card weighted-hover cursor-pointer rounded-2xl px-6 py-5 shadow-lg"
      style={{ color: "#FFFFFF", borderLeft: "4px solid #4CAF88" }}
    >
      <h3 className="font-extrabold text-lg sm:text-xl mb-2">
        {index}. {job.title}
      </h3>
      <p className="font-bold text-sm">
        Company: <span className="font-medium">{job.company}</span>
      </p>
      <p className="font-bold text-sm">
        Location: <span className="font-medium">{job.location}</span>
      </p>
      <p className="font-bold text-sm mt-1">Description:</p>
      <p className={`italic text-sm mt-0.5 ${open ? "" : "line-clamp-2"}`}>
        {job.description}
      </p>

      {open && (
        <div
          className="mt-4 flex items-center gap-3 animate-[fade-in_0.25s_ease]"
          onClick={(e) => e.stopPropagation()}
        >
          {job.salary && (
            <span className="text-xs bg-white/20 rounded-full px-3 py-1 font-semibold">
              ₹ {job.salary}
            </span>
          )}
          {canApply &&
            (applied ? (
              <span className="ml-auto text-xs bg-white text-teal rounded-full px-4 py-2 font-bold">
                ✓ Applied
              </span>
            ) : (
              <button
                onClick={apply}
                disabled={busy}
                className="ml-auto bg-white text-teal font-bold rounded-full px-5 py-2 text-sm transition hover:scale-105 disabled:opacity-60"
              >
                {busy ? "Applying…" : "Apply"}
              </button>
            ))}
        </div>
      )}
    </article>
  );
}
