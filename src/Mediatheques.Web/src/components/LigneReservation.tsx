import type { Reservation } from "@/api/types"
import { BadgeStatut } from "@/components/BadgeStatut"
import { Couverture } from "@/components/Couverture"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface LigneReservationProps {
  reservation: Reservation
  onAnnuler: (reservation: Reservation) => void
}

export function LigneReservation({ reservation, onAnnuler }: LigneReservationProps) {
  const { livre, retrait, statut } = reservation
  const active = statut === "Active"
  return (
    <li className="flex items-center gap-4 py-4">
      <Couverture titre={livre.titre} image={livre.couverture} vignette className={cn("w-10 shrink-0", !active && "opacity-45 grayscale")} />
      <div className="min-w-0 flex-1">
        <p className="font-heading text-lg leading-snug font-semibold">{livre.titre}</p>
        <p className="text-sm">{livre.auteur}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {active ? `À retirer à la ${retrait.nom}` : `Retrait prévu à la ${retrait.nom}`}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <BadgeStatut statut={statut} />
        {active && (
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:bg-destructive/8 hover:text-destructive"
            aria-label={`Annuler ${livre.titre}`}
            onClick={() => onAnnuler(reservation)}
          >
            Annuler
          </Button>
        )}
      </div>
    </li>
  )
}
