import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { AppHeader } from "./AppHeader";

export function JobsLayout({
  title,
  search,
  onSearchChange,
  children,
}: {
  title: string;
  search?: string;
  onSearchChange?: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60 flex flex-col min-h-screen">
        <AppHeader title={title} search={search} onSearchChange={onSearchChange} />
        <main className="flex-1 p-6 sm:p-8 animate-[fade-in_0.3s_ease]">{children}</main>
      </div>
    </div>
  );
}
