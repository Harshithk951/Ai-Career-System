import React from "react";

interface DoubleBezelProps {
  children: React.ReactNode;
  className?: string;
  coreClassName?: string;
  tone?: "alabaster" | "obsidian" | "stone";
}

export function DoubleBezel({
  children,
  className = "",
  coreClassName = "",
  tone = "alabaster",
}: DoubleBezelProps) {
  const outerStyle =
    tone === "obsidian"
      ? "bg-[#1C1A17] ring-1 ring-[#141311]/30"
      : "bg-[#EAE4D8]/85 ring-1 ring-[#141311]/[0.07]";

  const innerStyle =
    tone === "obsidian"
      ? "bg-[#141311] text-[#F6F3EC] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
      : tone === "stone"
      ? "bg-[#F3EFE6] text-[#141311] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
      : "bg-[#FDFCF9] text-[#141311] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]";

  return (
    <div className={`rounded-[1.35rem] sm:rounded-[1.75rem] p-1 sm:p-1.5 ${outerStyle} ${className}`}>
      <div
        className={`rounded-[calc(1.35rem-0.25rem)] sm:rounded-[calc(1.75rem-0.375rem)] h-full ${innerStyle} ${coreClassName}`}
      >
        {children}
      </div>
    </div>
  );
}

interface KineticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: React.ReactNode;
  variant?: "primary" | "secondary" | "signal";
}

export function KineticButton({
  label,
  icon,
  variant = "primary",
  className = "",
  ...props
}: KineticButtonProps) {
  const styles =
    variant === "signal"
      ? "bg-[#C84B31] text-[#FDFCF9] hover:bg-[#B23F27]"
      : variant === "secondary"
      ? "bg-[#EAE4D8] text-[#141311] hover:bg-[#DFD7C8]"
      : "bg-[#141311] text-[#F6F3EC] hover:bg-[#272420]";

  const iconWell =
    variant === "secondary"
      ? "bg-[#FDFCF9] text-[#141311]"
      : "bg-[#FDFCF9]/15 text-[#FDFCF9]";

  return (
    <button
      {...props}
      className={`group inline-flex items-center gap-3 rounded-full pl-5 pr-1.5 py-1.5 text-sm font-medium cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B31] ${styles} ${className}`}
    >
      <span>{label}</span>
      <span
        className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105 ${iconWell}`}
      >
        {icon}
      </span>
    </button>
  );
}
