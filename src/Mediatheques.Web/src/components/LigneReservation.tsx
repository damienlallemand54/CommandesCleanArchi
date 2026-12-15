import type { Reservation } from "@/api/types"
import { BadgeStatut } from "@/components/BadgeStatut"
import { Button } from "@/components/ui/button"

interface LigneReservationProps {
  reservation: Reservation
  onAnnuler: (reservation: Reservation) => void
}

export function LigneReservation({ reservation, onAnnuler }: LigneReservationProps) {
  return (
    <li className="flex items-start justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="font-heading leading-snug">{reservation.livre.titre}</p>
        <p className="text-xs text-muted-foreground">Retrait : {reservation.retrait.nom}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <BadgeStatut statut={reservation.statut} />
        {reservation.statut === "Active" && (
          <Button
            variant="link"
            size="xs"
            className="h-auto px-0 text-destructive"
            onClick={() => onAnnuler(reservation)}
          >
            Annuler
          </Button>
        )}
      </div>
    </li>
  )
}
