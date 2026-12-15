import { useState } from "react"
import { api } from "@/api/client"
import type { Livre, Reservation } from "@/api/types"
import { BarreRecherche } from "@/components/BarreRecherche"
import { EnTete } from "@/components/EnTete"
import { ListeLivres } from "@/components/ListeLivres"
import { PanneauUsager } from "@/components/PanneauUsager"
import { SelecteurUsager } from "@/components/SelecteurUsager"
import { useChargement } from "@/hooks/useChargement"
import { executerAction, type Issue } from "@/lib/actions"
import { SERVICE_INDISPONIBLE } from "@/lib/libelles"

const CLE_USAGER = "usager"

/** Portail de Léa (slide 3) : trouver un livre, le réserver, suivre ses réservations. */
export function PortailUsager() {
  const usagers = useChargement(api.usagers, "usagers")
  const mediatheques = useChargement(api.mediatheques, "mediatheques")

  const [usagerChoisi, setUsagerChoisi] = useState(() => localStorage.getItem(CLE_USAGER) ?? undefined)
  const [recherche, setRecherche] = useState("")

  // Si l'usager mémorisé n'existe pas (ou plus), on prend le premier.
  const usagerId = usagers.donnees?.some((u) => u.id === usagerChoisi) ? usagerChoisi : usagers.donnees?.[0]?.id

  const livres = useChargement(() => api.livres(recherche), `livres:${recherche}`)
  const reservations = useChargement(
    () => (usagerId ? api.reservations(usagerId) : Promise.resolve(undefined)),
    `reservations:${usagerId}`,
  )

  const usager = usagers.donnees?.find((u) => u.id === usagerId)
  const plafond = reservations.donnees?.plafond ?? 0

  const changerUsager = (id: string) => {
    localStorage.setItem(CLE_USAGER, id)
    setUsagerChoisi(id)
  }

  const reserver = async (livre: Livre, mediathequeRetraitId: string | undefined): Promise<Issue> => {
    if (!usager) return { acceptee: false, message: "Choisissez d'abord un usager" }
    const lieu = mediatheques.donnees?.find((m) => m.id === (mediathequeRetraitId ?? usager.mediathequePrefereeId))
    const issue = await executerAction(
      () => api.reserver({ usagerId: usager.id, livreId: livre.id, mediathequeRetraitId }),
      `« ${livre.titre} » est réservé, à retirer à ${lieu?.nom ?? "votre médiathèque"}`,
      { plafond, refusEnNotification: false },
    )
    if (issue.acceptee) reservations.recharger()
    return issue
  }

  const annuler = async (reservation: Reservation) => {
    const { acceptee } = await executerAction(
      () => api.annuler(reservation.numero),
      `Réservation de « ${reservation.livre.titre} » annulée`,
    )
    if (acceptee) reservations.recharger()
  }

  const choisirMediatheque = async (mediathequeId: string) => {
    if (!usager) return
    const nom = mediatheques.donnees?.find((m) => m.id === mediathequeId)?.nom
    const { acceptee } = await executerAction(
      () => api.choisirMediatheque(usager.id, mediathequeId),
      `Vos prochains livres vous attendront à ${nom}`,
    )
    if (acceptee) usagers.recharger()
  }

  const indisponible = usagers.enErreur || mediatheques.enErreur

  return (
    <>
      <EnTete surtitre="Réseau des médiathèques" titre="Trouver et réserver un livre">
        {usagers.donnees && (
          <SelecteurUsager usagers={usagers.donnees} usagerId={usagerId} onChange={changerUsager} />
        )}
      </EnTete>

      <main className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        {indisponible ? (
          <p className="text-destructive lg:col-span-2">{SERVICE_INDISPONIBLE}</p>
        ) : (
          <>
            <section aria-label="Rechercher un livre" className="grid gap-5">
              <BarreRecherche onRechercher={setRecherche} />
              <ListeLivres
                livres={livres.donnees}
                enCours={livres.enCours}
                recherche={recherche}
                mediatheques={mediatheques.donnees ?? []}
                mediathequePrefereeId={usager?.mediathequePrefereeId}
                onReserver={reserver}
              />
            </section>

            <aside aria-label="Mon espace">
              <PanneauUsager
                mediatheques={mediatheques.donnees ?? []}
                mediathequePrefereeId={usager?.mediathequePrefereeId}
                onChoisirMediatheque={choisirMediatheque}
                reservations={reservations.donnees}
                onAnnuler={annuler}
              />
            </aside>
          </>
        )}
      </main>
    </>
  )
}
