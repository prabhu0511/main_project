export function BrandPanel() {
  return (
    <div className="flex flex-col items-center justify-center px-8 py-12 bg-teal text-white min-h-full">
      <span
        className="text-white text-8xl sm:text-9xl font-extrabold tracking-tight leading-none"
        style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
      >
        KRSP
      </span>
      <div className="mt-10 rounded-3xl border-4 border-white px-8 py-8 max-w-xs w-full text-center bg-mint/30">
        <p className="text-2xl font-extrabold leading-tight" style={{ fontFamily: "Georgia, serif" }}>
          YOUR ONE STEP<br />SOLUTION TO JOB
        </p>
      </div>
    </div>
  );
}
