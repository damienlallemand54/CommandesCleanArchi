import type {
  DemandeReservation,
  Livre,
  Mediatheque,
  MotifRefus,
  Reponse,
  ReservationsUsager,
  Usager,
} from "@/api/types"

/** Le service est injoignable ou a répondu de façon inattendue. */
export class ErreurService extends Error {}

async function lire<T>(chemin: string): Promise<T> {
  const reponse = await fetch(chemin).catch(() => {
    throw new ErreurService()
  })
  if (!reponse.ok) throw new ErreurService()
  return (await reponse.json()) as T
}

/** Envoie une action. Un 422 est un refus métier, pas une erreur. */
async function ecrire(chemin: string, methode: "POST" | "PUT", corps?: unknown): Promise<Reponse> {
  const reponse = await fetch(chemin, {
    method: methode,
    headers: corps === undefined ? undefined : { "Content-Type": "application/json" },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  }).catch(() => {
    throw new ErreurService()
  })

  if (reponse.ok) return { acceptee: true }
  if (reponse.status === 422) {
    const refus = (await reponse.json().catch(() => null)) as { motif?: MotifRefus } | null
    return { acceptee: false, motif: refus?.motif }
  }
  throw new ErreurService()
}

export const api = {
  usagers: () => lire<Usager[]>("/api/usagers"),
  mediatheques: () => lire<Mediatheque[]>("/api/mediatheques"),
  livres: (recherche: string) => lire<Livre[]>(`/api/livres?recherche=${encodeURIComponent(recherche)}`),
  reservations: (usagerId: string) => lire<ReservationsUsager>(`/api/usagers/${usagerId}/reservations`),
  reserver: (demande: DemandeReservation) => ecrire("/api/reservations", "POST", demande),
  annuler: (numero: string) => ecrire(`/api/reservations/${numero}/annulation`, "POST"),
  choisirMediatheque: (usagerId: string, mediathequeId: string) =>
    ecrire(`/api/usagers/${usagerId}/mediatheque-preferee`, "PUT", { mediathequeId }),
}
