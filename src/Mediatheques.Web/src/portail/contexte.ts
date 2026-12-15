import { createContext, useContext } from "react"
import type { Livre, Mediatheque, Reservation, ReservationsUsager, Usager } from "@/api/types"
import type { Issue } from "@/lib/actions"

/** Ce que toutes les pages du portail partagent : l'usager, ses réservations, et les actions qu'il peut lancer. */
export interface Portail {
  usagers: Usager[] | undefined
  usager: Usager | undefined
  changerUsager: (id: string) => void
  mediatheques: Mediatheque[]
  reservations: ReservationsUsager | undefined
  /** Le service ne répond pas : rien ne peut s'afficher. */
  indisponible: boolean
  /** Le refus éventuel est rendu à l'appelant, qui l'affiche là où l'usager a agi. */
  reserver: (livre: Livre, mediathequeRetraitId: string | undefined) => Promise<Issue>
  annuler: (reservation: Reservation) => Promise<void>
  choisirMediatheque: (mediathequeId: string) => Promise<void>
}

export const ContextePortail = createContext<Portail | null>(null)

export function usePortail(): Portail {
  const portail = useContext(ContextePortail)
  if (!portail) throw new Error("usePortail s'utilise sous <FournisseurPortail>")
  return portail
}
