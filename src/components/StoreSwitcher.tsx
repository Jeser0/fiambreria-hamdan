import Link from "next/link";
import type { StoreMode } from "@/data/catalog";

export default function StoreSwitcher({ mode, onModeChange }: {
  mode: StoreMode;
  onModeChange?: (mode: StoreMode) => void;
}) {
  return (
    <div className="inline-flex rounded-2xl border border-[#8f1f23]/12 bg-white/75 p-1.5 shadow-sm" aria-label="Elegir tienda">
      {(["mayorista", "minorista"] as const).map((item) => {
        const className = `soft-press rounded-xl px-4 py-2.5 text-xs font-black transition ${mode === item ? "bg-[#8f1f23] text-white shadow-sm" : "text-[#6f3c34] hover:bg-[#fff2d6]"}`;
        const label = `Tienda ${item}`;
        return onModeChange ? (
          <button key={item} type="button" onClick={() => onModeChange(item)} aria-pressed={mode === item} className={`checkout-focus ${className}`}>
            {label}
          </button>
        ) : (
          <Link key={item} href={`/${item}`} className={className}>
            {label}
          </Link>
        );
      })}
    </div>
  );
}
