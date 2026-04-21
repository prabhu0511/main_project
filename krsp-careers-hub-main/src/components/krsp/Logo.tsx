export function Logo({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-extrabold tracking-tight ${className}`}
      style={{ fontFamily: "Poppins, system-ui, sans-serif" }}
    >
      <span className="text-teal">K</span>
      <span className="text-teal">R</span>
      <span className="text-mint">S</span>
      <span className="text-teal">P</span>
    </span>
  );
}
