export default function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dims = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-12 w-12" : "h-10 w-10";
  const text = size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";
  return (
    <div className="flex items-center gap-2.5">
      <svg className={dims} viewBox="0 0 48 48" fill="none">
        <rect width="48" height="48" rx="12" fill="#7867FF" />
        <path
          d="M14 14h6v20h-6V14zm10 0h4l8 12V14h6v20h-4l-8-12v12h-6V14z"
          fill="#F5F7FF"
        />
        {/* Circuit / speech accent */}
        <circle cx="38" cy="12" r="3" fill="#35D6E8" />
        <path d="M38 15v4M36 19h4" stroke="#35D6E8" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span className={`font-heading font-bold tracking-tight text-cloud ${text}`}>
        INTERVEXA
      </span>
    </div>
  );
}