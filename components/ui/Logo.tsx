import { cn } from "@/lib/utils";

/**
 * The Digital Inventory BD "D" mark, traced from the brand logo:
 * a 40-unit stroke D (right side a true semicircle) with an inner bar.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 354 396" className={className} aria-hidden="true">
      <path fillRule="evenodd" fill="currentColor" d="M0 0H155A198 198 0 0 1 155 396H0Z M40 40V356H155A158 158 0 0 0 155 40Z" />
      <rect x="124" y="116" width="44" height="164" fill="currentColor" />
    </svg>
  );
}

/** Mark on the brand-gradient tile, plus the wordmark. */
export function Logo({ name, className, compact = false }: { name: string; className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)} translate="no">
      <span
        className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-white/10 shadow-[0_6px_18px_-6px_rgba(181,64,77,0.7)]"
        style={{
          background:
            "radial-gradient(90% 80% at 15% 20%, #b4501f 0%, transparent 60%), radial-gradient(80% 80% at 85% 10%, #8a2a6a 0%, transparent 65%), radial-gradient(90% 90% at 70% 45%, #b5404d 0%, transparent 70%), radial-gradient(90% 70% at 40% 110%, #0f3d34 0%, transparent 70%), #2a1018",
        }}
      >
        <LogoMark className="h-[19px] w-[17px] text-white" />
      </span>
      {!compact && (
        <span className="whitespace-nowrap font-outfit text-[15px] font-medium leading-none tracking-[0.06em] text-cream sm:text-[17px]">
          {name}
        </span>
      )}
    </span>
  );
}
