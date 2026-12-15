import type { StatutReservation } from "@/api/types"
import { STATUTS } from "@/lib/libelles"
import { cn } from "@/lib/utils"

const COULEURS: Record<StatutReservation, string> = {
  Active: "text-primary before:bg-primary",
  Retiree: "text-muted-foreground before:bg-muted-foreground",
  Annulee: "text-destructive before:bg-destructive",
}

/** Le statut d'une réservation : un mot et une pastille, sans fond. */
export function BadgeStatut({ statut }: { statut: StatutReservation }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase before:size-1.5 before:rounded-full",
        COULEURS[statut],
      )}
    >
      {STATUTS[statut]}
    </span>
  )
}
