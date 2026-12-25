import { Flame } from "lucide-react";

export function VegMark({ veg, className = "" }: { veg: boolean; className?: string }) {
  return (
    <span title={veg ? "Vegetarian" : "Non-vegetarian"} className={`grid h-5 w-5 place-items-center rounded-[4px] border-2 bg-white ${veg ? "border-green-600" : "border-red-600"} ${className}`}>
      <span className={`h-2 w-2 rounded-full ${veg ? "bg-green-600" : "bg-red-600"}`} />
    </span>
  );
}

export function SpiceMeter({ level }: { level: number }) {
  return (
    <span className="flex items-center gap-0.5" title={`Spice ${level}/3`}>
      {[1, 2, 3].map((i) => (
        <Flame key={i} size={13} className={i <= level ? "fill-chili text-chili" : "text-cream/20"} />
      ))}
    </span>
  );
}
