import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import type { Livre, Mediatheque } from "@/api/types"
import { FenetreReservation } from "@/components/FenetreReservation"

const mediatheques: Mediatheque[] = [
  { id: "tilleuls", nom: "Médiathèque des Tilleuls" },
  { id: "gare", nom: "Médiathèque de la Gare" },
]
const livre: Livre = {
  id: "peste",
  titre: "La Peste",
  auteur: "Albert Camus",
  isbn: "9782070360420",
  couverture: null,
  mediatheque: mediatheques[1],
}

function afficher(onReserver = vi.fn().mockResolvedValue({ acceptee: true })) {
  const onFermer = vi.fn()
  render(
    <FenetreReservation
      livre={livre}
      mediatheques={mediatheques}
      mediathequePrefereeId="tilleuls"
      onReserver={onReserver}
      onFermer={onFermer}
    />,
  )
  const fenetre = within(screen.getByRole("dialog", { name: "Réserver « La Peste »" }))
  return { onReserver, onFermer, fenetre, utilisateur: userEvent.setup() }
}

describe("FenetreReservation", () => {
  it("présente le livre, où il est en rayon, et l'ISBN de l'édition", () => {
    const { fenetre } = afficher()

    expect(fenetre.getByText("Albert Camus, en rayon à la Médiathèque de la Gare")).toBeInTheDocument()
    expect(fenetre.getByText("ISBN 9782070360420")).toBeInTheDocument()
  })

  it("propose par défaut le retrait dans la médiathèque préférée", async () => {
    const { onReserver, onFermer, fenetre, utilisateur } = afficher()

    expect(fenetre.getByText("Médiathèque des Tilleuls")).toBeInTheDocument()
    await utilisateur.click(fenetre.getByRole("button", { name: "Confirmer la réservation" }))

    expect(onReserver).toHaveBeenCalledWith(livre, undefined)
    expect(onFermer).toHaveBeenCalled()
  })

  it("permet de retirer ailleurs", async () => {
    const { onReserver, fenetre, utilisateur } = afficher()

    await utilisateur.click(fenetre.getByRole("button", { name: "Retirer ailleurs" }))
    await utilisateur.click(fenetre.getByRole("combobox", { name: "Retrait à" }))
    await utilisateur.click(await screen.findByRole("option", { name: "Médiathèque de la Gare" }))
    await utilisateur.click(fenetre.getByRole("button", { name: "Confirmer la réservation" }))

    expect(onReserver).toHaveBeenCalledWith(livre, "gare")
  })

  it("affiche le refus et reste ouverte", async () => {
    const refus = "Vous avez déjà une réservation active pour ce livre"
    const { onFermer, fenetre, utilisateur } = afficher(vi.fn().mockResolvedValue({ acceptee: false, message: refus }))

    await utilisateur.click(fenetre.getByRole("button", { name: "Confirmer la réservation" }))

    expect(await fenetre.findByRole("alert")).toHaveTextContent(refus)
    expect(onFermer).not.toHaveBeenCalled()
  })

  it("se referme sans réserver", async () => {
    const { onReserver, onFermer, fenetre, utilisateur } = afficher()

    await utilisateur.click(fenetre.getByRole("button", { name: "Annuler" }))

    expect(onReserver).not.toHaveBeenCalled()
    expect(onFermer).toHaveBeenCalled()
  })
})
