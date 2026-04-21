import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, dashboardPathForRole, type AppRole } from "@/lib/auth";
import { TopNav } from "@/components/krsp/TopNav";
import { BrandPanel } from "@/components/krsp/BrandPanel";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Create your KRSP profile — Register" },
      { name: "description", content: "Sign up on KRSP and get one step closer to your dream job." },
      { property: "og:title", content: "Create your KRSP profile" },
      { property: "og:description", content: "Search & apply to jobs from India's No.1 Job Site." },
    ],
  }),
  component: RegisterPage,
});

const schema = z.object({
  name: z.string().trim().min(2, "Name too short").max(80),
  username: z
    .string()
    .trim()
    .min(3, "Username too short")
    .max(40)
    .regex(/^[a-zA-Z0-9._-]+$/, "Letters, numbers, . _ - only"),
  email: z.string().trim().email("Invalid email").max(255),
  password: z.string().min(8, "Min 8 characters").max(72),
});

function RegisterPage() {
  const navigate = useNavigate();
  const { user, role, loading } = useAuth();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<AppRole>("student");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user && role) {
    return <Navigate to={dashboardPathForRole(role)} />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse({ name, username, email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          name: parsed.data.name,
          username: parsed.data.username,
          role: selectedRole,
        },
      },
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Account created! Welcome to KRSP.");
    navigate({ to: dashboardPathForRole(selectedRole) });
  }

  return (
    <div className="min-h-screen bg-mint flex flex-col">
      <TopNav mode="register" />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2">
        <BrandPanel />
        <div className="flex items-center justify-center px-4 py-10 sm:px-8 bg-mint">
          <div className="w-full max-w-md bg-card rounded-3xl shadow-xl border border-border p-8 sm:p-10">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              Create your KRSP profile
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Search &amp; apply to jobs from India's No.1 Job Site
            </p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Field id="name" label="Name" value={name} onChange={setName} placeholder="Your full name" />
              <Field id="username" label="Username" value={username} onChange={setUsername} placeholder="Pick a username" />
              <Field id="email" type="email" label="Email" value={email} onChange={setEmail} placeholder="you@example.com" />
              <Field id="password" type="password" label="Password" value={password} onChange={setPassword} placeholder="Min 8 characters" />

              <div>
                <Label className="text-sm">I am a</Label>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <RolePill
                    active={selectedRole === "student"}
                    onClick={() => setSelectedRole("student")}
                    emoji="🧑‍🎓"
                    label="STUDENT"
                  />
                  <RolePill
                    active={selectedRole === "recruiter"}
                    onClick={() => setSelectedRole("recruiter")}
                    emoji="🧑‍🏫"
                    label="RECRUITER"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-teal text-teal-foreground hover:bg-teal/90 rounded-full h-12 text-base font-semibold"
              >
                {submitting ? "Creating..." : "Create Profile"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  id, label, value, onChange, type = "text", placeholder,
}: {
  id: string; label: string; value: string;
  onChange: (v: string) => void; type?: string; placeholder?: string;
}) {
  return (
    <div>
      <Label htmlFor={id} className="text-sm">{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 rounded-full h-11 px-4 border-border focus-visible:ring-teal focus-visible:border-teal"
      />
    </div>
  );
}

function RolePill({
  active, onClick, emoji, label,
}: { active: boolean; onClick: () => void; emoji: string; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full h-11 px-4 font-semibold text-sm flex items-center justify-center gap-2 transition-all border-2
        ${active
          ? "bg-teal text-teal-foreground border-teal shadow-md"
          : "bg-card text-foreground border-border hover:border-teal"}`}
    >
      <span aria-hidden>{emoji}</span>
      {label}
    </button>
  );
}
