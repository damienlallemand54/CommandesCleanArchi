// Contrat de l'API Réservations (Mediatheques.Api), côté client.

export type Profil = "Etudiant" | "Enseignant"

export type StatutReservation = "Active" | "Retiree" | "Annulee"

export type MotifRefus =
  | "PlafondAtteint"
  | "DejaReservee"
  | "AnnulationImpossible"
  | "UsagerInconnu"
  | "LivreInconnu"
  | "MediathequeInconnue"

export interface Mediatheque {
  id: string
  nom: string
}

export interface Usager {
  id: string
  nom: string
  profil: Profil
  mediathequePrefereeId: string
}

export interface Livre {
  id: string
  titre: string
  auteur: string
  isbn: string
  /** Adresse de l'image de couverture ; null si elle n'est pas connue. */
  couverture: string | null
  mediatheque: Mediatheque
}

export interface Reservation {
  numero: string
  livre: { titre: string; auteur: string; couverture: string | null }
  retrait: Mediatheque
  statut: StatutReservation
}

export interface ReservationsUsager {
  actives: number
  plafond: number
  reservations: Reservation[]
}

export interface DemandeReservation {
  usagerId: string
  livreId: string
  /** Sans lieu précisé, le serveur prend la médiathèque préférée. */
  mediathequeRetraitId?: string
}

/** Réponse d'une action : acceptée, ou refusée par une règle métier. */
export type Reponse = { acceptee: true } | { acceptee: false; motif?: MotifRefus }
