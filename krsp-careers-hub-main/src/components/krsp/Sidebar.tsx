import { Link, useLocation } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { useAuth } from "@/lib/auth";
import type { JobCategory } from "@/lib/categories";

const categoryItems: { label: string; category: JobCategory }[] = [
  { label: "Biomedical jobs", category: "biomedical" },
  { label: "Mech jobs", category: "mechanical" },
  { label: "Agri jobs", category: "agriculture" },
  { label: "Civil jobs", category: "civil" },
  { label: "IT jobs", category: "it" },
];

const extraItems = [
  { label: "Job Search", to: "/jobs/$category" as const, params: { category: "biomedical" as JobCategory } },
  { label: "Trending", to: "/trending" as const },
  { label: "Salary Insights", to: "/salary-insights" as const },
];

export function Sidebar() {
  const { pathname } = useLocation();
  const { role } = useAuth();

  return (
    <aside className="glass fixed top-0 left-0 z-30 w-60 h-screen text-teal-foreground flex flex-col px-4 pt-12 pb-6 gap-3 overflow-y-auto shadow-xl">
      <Link
        to="/jobs/$category"
        params={{ category: "biomedical" }}
        className="flex items-center gap-2 px-2 mb-6"
      >
        <Logo className="text-2xl" />
        <span className="font-bold tracking-wide text-lg" style={{ fontFamily: "Georgia, serif" }}>
          KRSP
        </span>
      </Link>

      <nav className="flex flex-col gap-3">
        {categoryItems.map((it) => {
          const active = pathname === `/jobs/${it.category}`;
          return (
            <Link
              key={it.category}
              to="/jobs/$category"
              params={{ category: it.category }}
              className={`rounded-2xl px-4 py-3 text-center font-bold text-sm transition-all duration-200 hover:scale-[1.03] ${
                active
                  ? "bg-white/95 text-teal shadow-md"
                  : "bg-mint/40 text-white hover:bg-mint/60"
              }`}
            >
              {it.label}
            </Link>
          );
        })}

        <div className="h-px bg-white/20 my-2" />

        {extraItems.slice(1).map((it) => {
          const active = pathname === it.to;
          return (
            <Link
              key={it.to}
              to={it.to}
              className={`rounded-2xl px-4 py-3 text-center font-bold text-sm transition-all duration-200 hover:scale-[1.03] ${
                active
                  ? "bg-white/95 text-teal shadow-md"
                  : "bg-mint/40 text-white hover:bg-mint/60"
              }`}
            >
              {it.label}
            </Link>
          );
        })}

        {role === "admin" && (
          <Link
            to="/admin"
            className={`rounded-2xl px-4 py-3 text-center font-bold text-sm transition-all duration-200 hover:scale-[1.03] ${
              pathname === "/admin"
                ? "bg-white/95 text-teal shadow-md"
                : "bg-mint/40 text-white hover:bg-mint/60"
            }`}
          >
            Admin
          </Link>
        )}
      </nav>
    </aside>
  );
}
