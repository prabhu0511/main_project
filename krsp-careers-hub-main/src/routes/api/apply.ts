import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export const Route = createFileRoute("/api/apply")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const authHeader = request.headers.get("authorization") ?? "";
          if (!authHeader.toLowerCase().startsWith("bearer ")) {
            return json({ error: "Unauthorized" }, 401);
          }

          const body = (await request.json()) as { jobId?: unknown };
          const jobId = typeof body.jobId === "string" ? body.jobId : "";
          if (!/^[0-9a-f-]{36}$/i.test(jobId)) {
            return json({ error: "Invalid jobId" }, 400);
          }

          const SUPABASE_URL = process.env.SUPABASE_URL ?? import.meta.env.VITE_SUPABASE_URL;
          const SUPABASE_KEY =
            process.env.SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

          if (!SUPABASE_URL || !SUPABASE_KEY) {
            return json({ error: "Server misconfigured" }, 500);
          }

          const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_KEY, {
            global: { headers: { Authorization: authHeader } },
            auth: { persistSession: false, autoRefreshToken: false },
          });

          const { data: userData, error: userErr } = await supabase.auth.getUser();
          if (userErr || !userData.user) return json({ error: "Unauthorized" }, 401);

          const { error } = await supabase.from("applications").insert({
            job_id: jobId,
            student_id: userData.user.id,
            status: "pending",
          });
          if (error) return json({ error: error.message }, 400);

          return json({ ok: true });
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Server error" }, 500);
        }
      },
    },
  },
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
