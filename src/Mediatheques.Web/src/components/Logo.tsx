import { cn } from "@/lib/utils"

/**
 * Le signe du réseau : un livre appuyé, comme sur l'étagère de l'accueil, avec le dos à nerfs
 * et un signet ocre qui dépasse. Le même dessin sert d'icône d'onglet (public/favicon.svg).
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden>
      <rect width="32" height="32" rx="7" className="fill-primary" />
      <g transform="rotate(-9 16 25)">
        <rect x="10" y="5.5" width="12.5" height="19" rx="1.3" className="fill-primary-foreground" />
        <rect x="10" y="5.5" width="3.2" height="19" rx="1.1" fill="#ddd3bf" />
        <rect x="10" y="8" width="3.2" height=".9" className="fill-primary" opacity=".55" />
        <rect x="10" y="21.1" width="3.2" height=".9" className="fill-primary" opacity=".55" />
        <rect x="15.2" y="9" width="5.2" height="1.4" rx=".4" className="fill-primary" />
        <rect x="15.2" y="11.6" width="3.4" height="1" rx=".4" className="fill-primary" opacity=".4" />
        <path d="M18.2 24h2.6v5.2l-1.3-1.2-1.3 1.2Z" fill="#c9973f" />
      </g>
    </svg>
  )
}
