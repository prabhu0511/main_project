import { Link } from "@tanstack/react-router";
import { Search, Settings, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";

export function AppHeader({
  title,
  search,
  onSearchChange,
}: {
  title: string;
  search?: string;
  onSearchChange?: (v: string) => void;
}) {
  const { role } = useAuth();
  const profilePath: "/recruiter" | "/admin" | "/profile" =
    role === "recruiter" ? "/recruiter" : role === "admin" ? "/admin" : "/profile";

  return (
    <header className="glass text-teal-foreground px-8 py-5 flex items-center justify-between gap-6 shadow-sm">
      <h1
        className="text-3xl sm:text-4xl font-extrabold tracking-tight"
        style={{ fontFamily: "Poppins, system-ui, sans-serif" }}
      >
        {title}
      </h1>
      <div className="flex items-center gap-4">
        {onSearchChange && (
          <div className="relative">
            <input
              value={search ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search"
              className="pl-4 pr-10 h-10 w-56 rounded-full bg-white text-foreground placeholder:text-teal/60 italic font-medium outline-none focus:ring-2 focus:ring-mint"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-teal" />
          </div>
        )}
        {role === "admin" && (
          <Link
            to="/admin-portal"
            className="hidden sm:flex items-center gap-1.5 px-4 h-10 rounded-full bg-white text-teal font-bold text-sm shadow-md hover:scale-105 transition"
          >
            <ShieldCheck className="size-4" /> Admin Dashboard
          </Link>
        )}
        <Link
          to={profilePath}
          aria-label="Settings"
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition hover:scale-110"
        >
          <Settings className="size-6 text-white" />
        </Link>
      </div>
    </header>
  );
}
