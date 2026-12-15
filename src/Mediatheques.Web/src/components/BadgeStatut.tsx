import type { StatutReservation } from "@/api/types"
import { Badge } from "@/components/ui/badge"
import { STATUTS } from "@/lib/libelles"
import { cn } from "@/lib/utils"

const COULEURS: Record<StatutReservation, string> = {
  Active: "bg-secondary text-secondary-foreground",
  Retiree: "bg-muted text-muted-foreground",
  Annulee: "bg-destructive/10 text-destructive",
}

export function BadgeStatut({ statut }: { statut: StatutReservation }) {
  return <Badge className={cn("rounded-full border-transparent", COULEURS[statut])}>{STATUTS[statut]}</Badge>
}
