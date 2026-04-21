import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, dashboardPathForRole } from "@/lib/auth";
import { TopNav } from "@/components/krsp/TopNav";
import { BrandPanel } from "@/components/krsp/BrandPanel";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login — KRSP" },
      { name: "description", content: "Log in to your KRSP account." },
    ],
  }),
  component: LoginPage,
});

const schema = z.object({
  email: z.string().trim().email("Invalid email").max(255),
  password: z.string().min(1, "Password required").max(72),
});

function LoginPage() {
  const navigate = useNavigate();
  const { user, role, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user && role) {
    return <Navigate to={dashboardPathForRole(role)} />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setSubmitting(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (error || !data.user) {
      setSubmitting(false);
      toast.error(error?.message ?? "Login failed");
      return;
    }
    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .maybeSingle();
    setSubmitting(false);
    toast.success("Welcome back!");
    navigate({ to: dashboardPathForRole((roleRow?.role as any) ?? "student") });
  }

  return (
    <div className="min-h-screen bg-mint flex flex-col">
      <TopNav mode="login" />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2">
        <BrandPanel />
        <div className="flex items-center justify-center px-4 py-10 sm:px-8 bg-mint">
          <div className="w-full max-w-md bg-card rounded-3xl shadow-xl border border-border p-8 sm:p-10">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              Welcome back to KRSP
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Log in to continue your job search
            </p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <Label htmlFor="email" className="text-sm">Email</Label>
                <Input
                  id="email" type="email" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 rounded-full h-11 px-4 focus-visible:ring-teal focus-visible:border-teal"
                />
              </div>
              <div>
                <Label htmlFor="password" className="text-sm">Password</Label>
                <Input
                  id="password" type="password" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="mt-1 rounded-full h-11 px-4 focus-visible:ring-teal focus-visible:border-teal"
                />
              </div>
              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-teal text-teal-foreground hover:bg-teal/90 rounded-full h-12 text-base font-semibold"
              >
                {submitting ? "Signing in..." : "Login"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
