import { vi } from "vitest"
import { api } from "@/api/client"
import type { Livre, Mediatheque, ReservationsUsager, Usager } from "@/api/types"

// Un petit réseau de test, et une API simulée qui le sert. Chaque test part d'un état neuf.

export const mediatheques: Mediatheque[] = [
  { id: "tilleuls", nom: "Médiathèque des Tilleuls" },
  { id: "gare", nom: "Médiathèque de la Gare" },
  { id: "campus", nom: "Médiathèque du Campus" },
]

export const usagers: Usager[] = [
  { id: "lea", nom: "Léa", profil: "Etudiant", mediathequePrefereeId: "tilleuls" },
  { id: "sam", nom: "Sam", profil: "Enseignant", mediathequePrefereeId: "campus" },
]

const [tilleuls, gare, campus] = mediatheques

export const livres: Livre[] = [
  { id: "etranger", titre: "L'Étranger", auteur: "Albert Camus", isbn: "isbn-etranger", couverture: null, mediatheque: gare },
  { id: "peste", titre: "La Peste", auteur: "Albert Camus", isbn: "isbn-peste", couverture: null, mediatheque: campus },
  { id: "miserables", titre: "Les Misérables", auteur: "Victor Hugo", isbn: "isbn-miserables", couverture: null, mediatheque: tilleuls },
  { id: "germinal", titre: "Germinal", auteur: "Émile Zola", isbn: "isbn-germinal", couverture: null, mediatheque: tilleuls },
]

export const reservationsDeLea: ReservationsUsager = {
  actives: 2,
  plafond: 5,
  reservations: [
    {
      numero: "r1",
      livre: { titre: "Germinal", auteur: "Émile Zola", couverture: null },
      retrait: tilleuls,
      statut: "Active",
    },
    {
      numero: "r2",
      livre: { titre: "La Peste", auteur: "Albert Camus", couverture: null },
      retrait: gare,
      statut: "Active",
    },
    {
      numero: "r3",
      livre: { titre: "Les Misérables", auteur: "Victor Hugo", couverture: null },
      retrait: tilleuls,
      statut: "Annulee",
    },
  ],
}

const sansAccent = (texte: string) =>
  texte
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()

/** Remplace chaque appel au serveur par une réponse tirée du réseau de test. */
export function simulerApi() {
  return {
    usagers: vi.spyOn(api, "usagers").mockResolvedValue(usagers),
    mediatheques: vi.spyOn(api, "mediatheques").mockResolvedValue(mediatheques),
    livres: vi
      .spyOn(api, "livres")
      .mockImplementation(async (recherche) =>
        livres.filter((l) => sansAccent(`${l.titre} ${l.auteur}`).includes(sansAccent(recherche))),
      ),
    reservations: vi.spyOn(api, "reservations").mockResolvedValue(reservationsDeLea),
    reserver: vi.spyOn(api, "reserver").mockResolvedValue({ acceptee: true }),
    annuler: vi.spyOn(api, "annuler").mockResolvedValue({ acceptee: true }),
    choisirMediatheque: vi.spyOn(api, "choisirMediatheque").mockResolvedValue({ acceptee: true }),
  }
}
