import { Layers } from "lucide-react";
export function Brand({ small }) {
  return (
    <div className="flex items-center gap-3 text-white text-2xl font-semibold tracking-tight">
      <span className="bg-emerald-500 rounded-lg p-2">
        <Layers />
      </span>
      {!small && "OrderHub"}
    </div>
  );
}
