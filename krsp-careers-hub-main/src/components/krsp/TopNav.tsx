import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

export function TopNav({ mode }: { mode: "register" | "login" }) {
  return (
    <header className="w-full bg-teal text-white">
      <div className="flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <Logo className="text-2xl text-white" />
          <span className="font-bold text-lg" style={{ fontFamily: "Georgia, serif" }}>KRSP</span>
        </Link>
        {mode === "register" ? (
          <Link to="/login" className="italic font-extrabold text-sm sm:text-base text-white hover:underline">
            ALREADY REGISTERED? <span className="underline">LOGIN</span> HERE
          </Link>
        ) : (
          <Link to="/" className="italic font-extrabold text-sm sm:text-base text-white hover:underline">
            NEW HERE? <span className="underline">REGISTER</span> NOW
          </Link>
        )}
      </div>
    </header>
  );
}
