import type { CSSProperties } from "react"
import { nomSurCouverture, teinteCouverture } from "@/lib/couvertures"
import { cn } from "@/lib/utils"

interface CouvertureProps {
  titre: string
  auteur?: string
  /** Sans texte imprimé : la vignette d'une liste. */
  vignette?: boolean
  className?: string
}

/**
 * Une couverture typographique, comme une reliure de bibliothèque : une toile, un mors, le titre et l'auteur.
 * Purement décorative : le titre et l'auteur sont toujours écrits à côté, pour tous.
 */
export function Couverture({ titre, auteur, vignette = false, className }: CouvertureProps) {
  const { toile, encre } = teinteCouverture(titre)
  return (
    <div
      aria-hidden
      className={cn(
        "@container relative aspect-[2/3] overflow-hidden rounded-[2px_4px_4px_2px] text-left shadow-[0_1px_1px_rgb(0_0_0/0.12),0_8px_18px_-10px_rgb(0_0_0/0.45)]",
        className,
      )}
      style={{ backgroundColor: toile, color: encre }}
    >
      {/* Le mors : le pli de la reliure, côté dos. */}
      <span className="absolute inset-y-0 left-0 w-[5%] bg-black/10" />
      <span className="absolute inset-y-0 left-[5%] w-px bg-black/20" />
      {!vignette && (
        <span className="flex h-full flex-col justify-between py-[12%] pr-[10%] pl-[16%]">
          <span className="font-heading text-[11.5cqw] leading-[1.08] font-semibold tracking-[-0.01em] [overflow-wrap:anywhere]">
            {titre}
          </span>
          {auteur && (
            <span className="grid gap-[5cqw]">
              <span className="h-px w-[22%] bg-current opacity-50" />
              <span className="text-[6.5cqw] font-semibold tracking-[0.14em] uppercase opacity-85">
                {nomSurCouverture(auteur)}
              </span>
            </span>
          )}
        </span>
      )}
    </div>
  )
}

interface DosDeLivreProps {
  titre: string
  auteur: string
  className?: string
  style?: CSSProperties
}

/** Le dos d'un livre rangé debout : le titre se lit de bas en haut, comme sur les éditions françaises. */
export function DosDeLivre({ titre, auteur, className, style }: DosDeLivreProps) {
  const { toile, encre } = teinteCouverture(titre)
  return (
    <div
      aria-hidden
      className={cn(
        "relative flex flex-col items-center justify-between overflow-hidden rounded-t-[3px] py-4 shadow-[inset_-3px_0_6px_rgb(0_0_0/0.12),inset_3px_0_4px_rgb(255_255_255/0.06)]",
        className,
      )}
      style={{ backgroundColor: toile, color: encre, ...style }}
    >
      {/* Les nerfs du dos, en haut et en bas. */}
      <span className="absolute inset-x-0 top-2.5 h-px bg-current opacity-35" />
      <span className="absolute inset-x-0 bottom-2.5 h-px bg-current opacity-35" />
      <span className="min-h-0 truncate font-heading text-[0.95rem] leading-none font-semibold [writing-mode:vertical-rl] rotate-180">
        {titre}
      </span>
      <span className="mt-3 text-[0.6rem] font-semibold tracking-[0.12em] uppercase opacity-80 [writing-mode:vertical-rl] rotate-180">
        {nomSurCouverture(auteur)}
      </span>
    </div>
  )
}
