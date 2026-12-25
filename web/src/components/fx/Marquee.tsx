import type { ReactNode } from "react";

export default function Marquee({
  children, reverse = false, fast = false, className = "",
}: { children: ReactNode; reverse?: boolean; fast?: boolean; className?: string }) {
  return (
    <div className={`relative flex overflow-hidden ${className}`}>
      <div
        className={`flex shrink-0 items-center gap-10 pr-10 ${fast ? "animate-marquee-fast" : "animate-marquee"}`}
        style={{ animationDirection: reverse ? "reverse" : "normal" }}
      >
        {children}
        {children}
      </div>
    </div>
  );
}
