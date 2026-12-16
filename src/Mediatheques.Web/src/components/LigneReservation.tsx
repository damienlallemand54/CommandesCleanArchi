import type { Reservation } from "@/api/types"
import { BadgeStatut } from "@/components/BadgeStatut"
import { Couverture } from "@/components/Couverture"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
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
          // Une annulation ne se rattrape pas : on la fait confirmer, le focus sur le choix sans risque.
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:bg-destructive/8 hover:text-destructive"
                aria-label={`Annuler ${livre.titre}`}
              >
                Annuler
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-md">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-heading text-xl font-medium">
                  Annuler la réservation de « {livre.titre} » ?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Le livre ne vous attendra plus à la {retrait.nom}. Pour le retrouver, il faudra le réserver à nouveau.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="h-10 px-4">Garder ma réservation</AlertDialogCancel>
                <AlertDialogAction variant="destructive" className="h-10 px-4" onClick={() => onAnnuler(reservation)}>
                  Annuler la réservation
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </li>
  )
}
