import { useRef, useState, type ReactNode } from "react"
import { api } from "@/api/client"
import type { Livre, Reservation } from "@/api/types"
import { FenetreConnexion } from "@/components/FenetreConnexion"
import { FenetreReservation } from "@/components/FenetreReservation"
import { useChargement } from "@/hooks/useChargement"
import { executerAction, type Issue } from "@/lib/actions"
import { ContextePortail, type Portail } from "@/portail/contexte"

const CLE_SESSION = "usager"

/**
 * Charge la session et les réservations une fois pour tout le portail. Aucune règle ici : le serveur décide.
 * La session n'est pour l'instant qu'un compte de démonstration mémorisé dans le navigateur ;
 * la vraie authentification (18/01) remplacera seConnecter et seDeconnecter, sans toucher aux pages.
 */
export function FournisseurPortail({ children }: { children: ReactNode }) {
  const usagers = useChargement(api.usagers, "usagers")
  const mediatheques = useChargement(api.mediatheques, "mediatheques")
  const [usagerConnecte, setUsagerConnecte] = useState(() => localStorage.getItem(CLE_SESSION) ?? undefined)
  const [invitation, setInvitation] = useState<string>()
  // La fenêtre de réservation vit ici, pas dans la carte du livre : la carte peut disparaître
  // (la sélection de l'accueil change à la connexion) sans interrompre la réservation.
  const [livreAReserver, setLivreAReserver] = useState<Livre>()
  const apresConnexion = useRef<() => void>(undefined)

  // Un compte mémorisé qui n'existe plus ne connecte personne.
  const usager = usagers.donnees?.find((u) => u.id === usagerConnecte)
  const reservations = useChargement(
    () => (usager ? api.reservations(usager.id) : Promise.resolve(undefined)),
    `reservations:${usager?.id}`,
  )
  const nomDe = (mediathequeId: string | undefined) => mediatheques.donnees?.find((m) => m.id === mediathequeId)?.nom

  const seConnecter = (id: string) => {
    localStorage.setItem(CLE_SESSION, id)
    setUsagerConnecte(id)
    setInvitation(undefined)
    apresConnexion.current?.()
    apresConnexion.current = undefined
  }

  /** Le refus éventuel est rendu à la fenêtre, qui l'affiche là où l'usager a agi. */
  const reserver = async (livre: Livre, mediathequeRetraitId: string | undefined): Promise<Issue> => {
    if (!usager) return { acceptee: false, message: "Connectez-vous pour réserver" }
    const lieu = nomDe(mediathequeRetraitId ?? usager.mediathequePrefereeId) ?? "votre médiathèque"
    const issue = await executerAction(
      () => api.reserver({ usagerId: usager.id, livreId: livre.id, mediathequeRetraitId }),
      `« ${livre.titre} » vous attendra à la ${lieu}`,
      { plafond: reservations.donnees?.plafond ?? 0, refusEnNotification: false },
    )
    if (issue.acceptee) reservations.recharger()
    return issue
  }

  const portail: Portail = {
    usagers: usagers.donnees,
    usager,
    mediatheques: mediatheques.donnees ?? [],
    reservations: usager ? reservations.donnees : undefined,
    indisponible: usagers.enErreur || mediatheques.enErreur,

    reessayer() {
      usagers.recharger()
      mediatheques.recharger()
    },

    seConnecter,

    seDeconnecter() {
      localStorage.removeItem(CLE_SESSION)
      setUsagerConnecte(undefined)
    },

    exigerConnexion(suite, titre = "Se connecter") {
      if (usager) return suite?.()
      apresConnexion.current = suite
      setInvitation(titre)
    },

    ouvrirReservation(livre: Livre) {
      portail.exigerConnexion(() => setLivreAReserver(livre), "Connectez-vous pour réserver")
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

  return (
    <ContextePortail value={portail}>
      {children}
      {livreAReserver && usager && (
        <FenetreReservation
          livre={livreAReserver}
          mediatheques={portail.mediatheques}
          mediathequePrefereeId={usager.mediathequePrefereeId}
          onReserver={reserver}
          onFermer={() => setLivreAReserver(undefined)}
        />
      )}
      {invitation && usagers.donnees && (
        <FenetreConnexion
          titre={invitation}
          usagers={usagers.donnees}
          mediatheques={portail.mediatheques}
          onChoisir={seConnecter}
          onFermer={() => {
            apresConnexion.current = undefined
            setInvitation(undefined)
          }}
        />
      )}
    </ContextePortail>
  )
}
