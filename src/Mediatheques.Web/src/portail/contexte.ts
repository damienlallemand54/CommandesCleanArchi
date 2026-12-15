import { createContext, useContext } from "react"
import type { Livre, Mediatheque, Reservation, ReservationsUsager, Usager } from "@/api/types"

/** Ce que toutes les pages du portail partagent : la session, les réservations, et les actions de l'usager. */
export interface Portail {
  usagers: Usager[] | undefined
  /** L'usager connecté ; undefined tant que personne ne l'est. */
  usager: Usager | undefined
  mediatheques: Mediatheque[]
  reservations: ReservationsUsager | undefined
  /** Le service ne répond pas : rien ne peut s'afficher. */
  indisponible: boolean
  /** Relance le chargement de ce qui a échoué. */
  reessayer: () => void

  /** En attendant l'authentification (séance du 18/01) : on choisit un compte de démonstration. */
  seConnecter: (usagerId: string) => void
  seDeconnecter: () => void
  /**
   * Lance `suite` si l'usager est connecté ; sinon l'invite d'abord à se connecter,
   * et ne lance `suite` qu'une fois connecté. `invitation` titre la fenêtre de connexion.
   */
  exigerConnexion: (suite?: () => void, invitation?: string) => void

  /** Ouvre la réservation du livre, après avoir invité à se connecter si besoin. */
  ouvrirReservation: (livre: Livre) => void
  annuler: (reservation: Reservation) => Promise<void>
  choisirMediatheque: (mediathequeId: string) => Promise<void>
}

export const ContextePortail = createContext<Portail | null>(null)

export function usePortail(): Portail {
  const portail = useContext(ContextePortail)
  if (!portail) throw new Error("usePortail s'utilise sous <FournisseurPortail>")
  return portail
}
