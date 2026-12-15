/** Teinte d'une couverture : la toile et la couleur du texte imprimé dessus. */
export interface Teinte {
  toile: string
  encre: string
}

/** Les toiles de reliure du réseau : des couleurs de bibliothèque, sourdes, lisibles avec leur encre. */
export const TEINTES: readonly Teinte[] = [
  { toile: "#1f5641", encre: "#f3efe4" },
  { toile: "#8f3f2b", encre: "#f6ece2" },
  { toile: "#c9973f", encre: "#1c1a14" },
  { toile: "#22303b", encre: "#ece7da" },
  { toile: "#5d7a86", encre: "#f4f1ea" },
  { toile: "#a7b08f", encre: "#1d241c" },
  { toile: "#e4dccb", encre: "#22303b" },
]

/**
 * Le même titre donne toujours la même teinte : un livre garde sa couverture d'une page à l'autre.
 * La clé est le titre, unique dans le catalogue, et connu partout (une réservation ne porte pas l'identifiant du livre).
 */
export function teinteCouverture(titre: string): Teinte {
  let empreinte = 0
  for (const caractere of titre) empreinte = (empreinte * 31 + caractere.charCodeAt(0)) >>> 0
  return TEINTES[empreinte % TEINTES.length]
}

/** Le nom imprimé sur la couverture : le dernier mot du nom de l'auteur (« Camus », « Saint-Exupéry »). */
export function nomSurCouverture(auteur: string): string {
  return auteur.trim().split(/\s+/).at(-1) ?? auteur
}
