import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { UserCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Sidebar } from "@/components/krsp/Sidebar";
import { AppHeader } from "@/components/krsp/AppHeader";

export const Route = createFileRoute("/recruiter")({
  head: () => ({ meta: [{ title: "Recruiter Profile — KRSP" }] }),
  component: RecruiterProfile,
});

function RecruiterProfile() {
  const { user, role, loading, signOut } = useAuth();
  const [name, setName] = useState("");
  const [recent, setRecent] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const { data: prof } = await supabase
        .from("profiles").select("name,username").eq("id", user.id).maybeSingle();
      setName(prof?.name || prof?.username || user.email || "Recruiter");
      const { data: job } = await supabase
        .from("jobs").select("title").eq("recruiter_id", user.id)
        .order("created_at", { ascending: false }).limit(1).maybeSingle();
      setRecent(job?.title ?? null);
    })();
  }, [user?.id]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60 flex flex-col min-h-screen">
        <AppHeader title="RECRUITER PROFILE" />
        <main className="flex-1 flex flex-col items-center justify-center text-center p-8 animate-[fade-in_0.3s_ease]">
          <UserCircle2 className="size-44 text-mint" strokeWidth={1.2} />
          <h2 className="mt-6 text-2xl font-bold">{name}</h2>
          <p className="mt-3 font-bold">Email : <span className="font-medium">{user.email}</span></p>
          <p className="mt-2 font-bold">Role: <span className="font-medium">{role ?? "recruiter"}</span></p>
          <p className="mt-2 font-bold">
            Recent job: <span className="font-medium">{recent ?? "—"}</span>
          </p>
          <Link
            to="/add-job"
            className="mt-6 rounded-full bg-mint text-teal font-bold px-8 py-3 shadow-md hover:scale-105 transition"
          >
            Add new job
          </Link>
          <button
            onClick={signOut}
            className="mt-3 text-sm text-teal underline hover:no-underline"
          >
            Sign out
          </button>
        </main>
      </div>
    </div>
  );
}
