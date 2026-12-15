import { useState, type ReactNode } from "react"
import { api } from "@/api/client"
import type { Livre, Reservation } from "@/api/types"
import { useChargement } from "@/hooks/useChargement"
import { executerAction } from "@/lib/actions"
import { ContextePortail, type Portail } from "@/portail/contexte"

const CLE_USAGER = "usager"

/** Charge l'usager et ses réservations une fois pour tout le portail. Aucune règle ici : le serveur décide. */
export function FournisseurPortail({ children }: { children: ReactNode }) {
  const usagers = useChargement(api.usagers, "usagers")
  const mediatheques = useChargement(api.mediatheques, "mediatheques")
  const [usagerChoisi, setUsagerChoisi] = useState(() => localStorage.getItem(CLE_USAGER) ?? undefined)

  // Si l'usager mémorisé n'existe pas (ou plus), on prend le premier.
  const usager = usagers.donnees?.find((u) => u.id === usagerChoisi) ?? usagers.donnees?.[0]
  const reservations = useChargement(
    () => (usager ? api.reservations(usager.id) : Promise.resolve(undefined)),
    `reservations:${usager?.id}`,
  )
  const nomDe = (mediathequeId: string | undefined) => mediatheques.donnees?.find((m) => m.id === mediathequeId)?.nom

  const portail: Portail = {
    usagers: usagers.donnees,
    usager,
    mediatheques: mediatheques.donnees ?? [],
    reservations: reservations.donnees,
    indisponible: usagers.enErreur || mediatheques.enErreur,

    changerUsager(id) {
      localStorage.setItem(CLE_USAGER, id)
      setUsagerChoisi(id)
    },

    async reserver(livre: Livre, mediathequeRetraitId: string | undefined) {
      if (!usager) return { acceptee: false, message: "Choisissez d'abord un usager" }
      const lieu = nomDe(mediathequeRetraitId ?? usager.mediathequePrefereeId) ?? "votre médiathèque"
      const issue = await executerAction(
        () => api.reserver({ usagerId: usager.id, livreId: livre.id, mediathequeRetraitId }),
        `« ${livre.titre} » vous attendra à la ${lieu}`,
        { plafond: reservations.donnees?.plafond ?? 0, refusEnNotification: false },
      )
      if (issue.acceptee) reservations.recharger()
      return issue
    },

    async annuler(reservation: Reservation) {
      const { acceptee } = await executerAction(
        () => api.annuler(reservation.numero),
        `Réservation de « ${reservation.livre.titre} » annulée`,
      )
      if (acceptee) reservations.recharger()
    },

    async choisirMediatheque(mediathequeId: string) {
      if (!usager) return
      const { acceptee } = await executerAction(
        () => api.choisirMediatheque(usager.id, mediathequeId),
        `Vos prochains livres vous attendront à la ${nomDe(mediathequeId)}`,
      )
      if (acceptee) usagers.recharger()
    },
  }

  return <ContextePortail value={portail}>{children}</ContextePortail>
}
