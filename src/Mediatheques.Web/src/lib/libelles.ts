import type { MotifRefus, Profil, StatutReservation } from "@/api/types"

export const PROFILS: Record<Profil, string> = {
  Etudiant: "profil étudiant",
  Enseignant: "profil enseignant",
}

export const STATUTS: Record<StatutReservation, string> = {
  Active: "Active",
  Retiree: "Retirée",
  Annulee: "Annulée",
}

export function texteRefus(motif: MotifRefus | undefined, plafond: number): string {
  switch (motif) {
    case "PlafondAtteint":
      return `Vous avez déjà ${plafond} réservations actives, le maximum pour votre profil`
    case "DejaReservee":
      return "Vous avez déjà une réservation active pour ce livre"
    case "AnnulationImpossible":
      return "Cette réservation ne peut plus être annulée"
    case "LivreInconnu":
      return "Ce livre n'est plus proposé à la réservation"
    case "MediathequeInconnue":
      return "Cette médiathèque n'existe pas"
    case "UsagerInconnu":
      return "Usager inconnu"
    default:
      return "La demande a été refusée"
  }
}

export const SERVICE_INDISPONIBLE = "Le service ne répond pas, réessayez dans un instant"

/** « 1 titre », « 4 titres » */
export function compter(nombre: number, singulier: string, pluriel = `${singulier}s`): string {
  return `${nombre} ${nombre > 1 ? pluriel : singulier}`
}
