export default function Logo({ size = "md" }) {
  const box = size === "lg" ? 40 : 32;
  const text = size === "lg" ? "text-2xl" : "text-[1.08rem]";

  return (
    <span className="inline-flex items-center gap-3">
      <span
        className="flex items-center justify-center rounded-xl bg-gradient-to-br from-[#3168A1] to-[#66A3BF] text-white shadow-md shadow-[#3168A1]/20"
        style={{ width: box, height: box }}
      >
        <span className="text-base font-bold leading-none">P</span>
      </span>
      <span className="leading-none">
        <span className={`${text} font-extrabold tracking-tight text-[#1C2833] dark:text-[#F1F5F9]`}>
          Project<span className="text-[#3168A1] dark:text-[#66A3BF]">Pulse</span>
        </span>
        <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.14em] text-[#566573] dark:text-[#94A3B8]">
          Collaboration Hub
        </span>
      </span>
    </span>
  );
}