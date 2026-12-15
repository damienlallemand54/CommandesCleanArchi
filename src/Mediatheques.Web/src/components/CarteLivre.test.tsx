import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import type { Livre, Mediatheque } from "@/api/types"
import { CarteLivre } from "@/components/CarteLivre"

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
  render(
    <CarteLivre livre={livre} mediatheques={mediatheques} mediathequePrefereeId="tilleuls" onReserver={onReserver} />,
  )
  return { onReserver, utilisateur: userEvent.setup() }
}

async function ouvrir(utilisateur: ReturnType<typeof userEvent.setup>) {
  await utilisateur.click(screen.getByRole("button", { name: "Réserver La Peste" }))
  return within(await screen.findByRole("dialog", { name: "Réserver « La Peste »" }))
}

describe("CarteLivre", () => {
  it("présente le livre et où il est en rayon", () => {
    afficher()

    expect(screen.getByRole("heading", { name: "La Peste" })).toBeInTheDocument()
    expect(screen.getByText("Albert Camus")).toBeInTheDocument()
    expect(screen.getByText("En rayon à la Médiathèque de la Gare")).toBeInTheDocument()
  })

  it("propose par défaut le retrait dans la médiathèque préférée", async () => {
    const { onReserver, utilisateur } = afficher()

    const fenetre = await ouvrir(utilisateur)
    expect(fenetre.getByText("Médiathèque des Tilleuls")).toBeInTheDocument()
    await utilisateur.click(fenetre.getByRole("button", { name: "Confirmer la réservation" }))

    expect(onReserver).toHaveBeenCalledWith(livre, undefined)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("indique l'ISBN de l'édition", async () => {
    const { utilisateur } = afficher()

    const fenetre = await ouvrir(utilisateur)

    expect(fenetre.getByText("ISBN 9782070360420")).toBeInTheDocument()
  })

  it("permet de retirer ailleurs", async () => {
    const { onReserver, utilisateur } = afficher()

    const fenetre = await ouvrir(utilisateur)
    await utilisateur.click(fenetre.getByRole("button", { name: "Retirer ailleurs" }))
    await utilisateur.click(fenetre.getByRole("combobox", { name: "Retrait à" }))
    await utilisateur.click(await screen.findByRole("option", { name: "Médiathèque de la Gare" }))
    await utilisateur.click(fenetre.getByRole("button", { name: "Confirmer la réservation" }))

    expect(onReserver).toHaveBeenCalledWith(livre, "gare")
  })

  it("affiche le refus et reste ouverte", async () => {
    const refus = "Vous avez déjà une réservation active pour ce livre"
    const { utilisateur } = afficher(vi.fn().mockResolvedValue({ acceptee: false, message: refus }))

    const fenetre = await ouvrir(utilisateur)
    await utilisateur.click(fenetre.getByRole("button", { name: "Confirmer la réservation" }))

    expect(await fenetre.findByRole("alert")).toHaveTextContent(refus)
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("se referme sans réserver", async () => {
    const { onReserver, utilisateur } = afficher()

    const fenetre = await ouvrir(utilisateur)
    await utilisateur.click(fenetre.getByRole("button", { name: "Annuler" }))

    expect(onReserver).not.toHaveBeenCalled()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("repart du lieu préféré à la réouverture", async () => {
    const { utilisateur } = afficher()

    let fenetre = await ouvrir(utilisateur)
    await utilisateur.click(fenetre.getByRole("button", { name: "Retirer ailleurs" }))
    await utilisateur.click(fenetre.getByRole("button", { name: "Annuler" }))
    fenetre = await ouvrir(utilisateur)

    expect(fenetre.queryByRole("combobox")).not.toBeInTheDocument()
  })
})
