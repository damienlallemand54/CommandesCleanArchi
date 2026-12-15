import type { CSSProperties } from "react"
import type { Livre } from "@/api/types"
import { Couverture } from "@/components/Couverture"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface CarteLivreProps {
  livre: Livre
  /** Demande la réservation : le portail invite à se connecter si besoin, puis ouvre la fenêtre de réservation. */
  onReserver: (livre: Livre) => void
  className?: string
  style?: CSSProperties
}

/** Un livre du catalogue : sa couverture, où il est en rayon, et le bouton pour le réserver. */
export function CarteLivre({ livre, onReserver, className, style }: CarteLivreProps) {
  return (
    <article className={cn("group flex flex-col", className)} style={style}>
      {/* Raccourci à la souris ; au clavier et pour les lecteurs d'écran, c'est le bouton « Réserver ». */}
      <button type="button" tabIndex={-1} aria-hidden onClick={() => onReserver(livre)} className="cursor-pointer">
        <Couverture
          titre={livre.titre}
          auteur={livre.auteur}
          image={livre.couverture}
          className="transition-transform duration-300 ease-out group-hover:-translate-y-1.5 motion-reduce:transition-none"
        />
      </button>
      <h3 className="mt-3.5 text-[1.05rem] leading-snug font-semibold">{livre.titre}</h3>
      <p className="mt-0.5 text-sm">{livre.auteur}</p>
      <p className="mt-1 mb-3 text-xs text-muted-foreground">En rayon à la {livre.mediatheque.nom}</p>
      <Button
        variant="outline"
        onClick={() => onReserver(livre)}
        aria-label={`Réserver ${livre.titre}`}
        className="mt-auto h-9 self-start px-4"
      >
        Réserver
      </Button>
    </article>
  )
}
