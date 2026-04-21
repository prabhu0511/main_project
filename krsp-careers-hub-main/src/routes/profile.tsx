import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { UserCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Sidebar } from "@/components/krsp/Sidebar";
import { AppHeader } from "@/components/krsp/AppHeader";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Student Profile — KRSP" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, role, loading, signOut } = useAuth();
  const [name, setName] = useState("");
  const [recent, setRecent] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const { data: prof } = await supabase
        .from("profiles").select("name,username").eq("id", user.id).maybeSingle();
      setName(prof?.name || prof?.username || user.email || "Student");

      const { data: app } = await supabase
        .from("applications")
        .select("jobs(title)")
        .eq("student_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      const jobs = (app as unknown as { jobs?: { title?: string } } | null)?.jobs;
      setRecent(jobs?.title ?? null);
    })();
  }, [user?.id]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60 flex flex-col min-h-screen">
        <AppHeader title="STUDENT PROFILE" />
        <main className="flex-1 flex flex-col items-center justify-center text-center p-8 animate-[fade-in_0.3s_ease]">
          <UserCircle2 className="size-44 text-mint" strokeWidth={1.2} />
          <h2 className="mt-6 text-2xl font-bold uppercase">{name}</h2>
          <p className="mt-3 font-bold">Email : <span className="font-medium">{user.email}</span></p>
          <p className="mt-2 font-bold">Role: <span className="font-medium">{role ?? "student"}</span></p>
          <p className="mt-2 font-bold">
            Recent job: <span className="font-medium">{recent ?? "—"}</span>
          </p>
          <div className="mt-8 flex gap-3">
            <Link
              to="/jobs/$category"
              params={{ category: "biomedical" }}
              className="rounded-full bg-teal text-white px-5 py-2 font-semibold hover:scale-105 transition"
            >
              Browse jobs
            </Link>
            <button
              onClick={signOut}
              className="rounded-full bg-white border border-border-green text-teal px-5 py-2 font-semibold hover:scale-105 transition"
            >
              Sign out
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
