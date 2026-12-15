import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import type { Livre, Mediatheque } from "@/api/types"
import { CarteLivre } from "@/components/CarteLivre"

const mediatheques: Mediatheque[] = [
  { id: "tilleuls", nom: "Médiathèque des Tilleuls" },
  { id: "gare", nom: "Médiathèque de la Gare" },
]
const livre: Livre = { id: "peste", titre: "La Peste", auteur: "Albert Camus", mediatheque: mediatheques[1] }

function afficher(onReserver = vi.fn().mockResolvedValue({ acceptee: true })) {
  render(
    <CarteLivre livre={livre} mediatheques={mediatheques} mediathequePrefereeId="tilleuls" onReserver={onReserver} />,
  )
  return { onReserver, utilisateur: userEvent.setup() }
}

describe("CarteLivre", () => {
  it("présente le livre et où il est en rayon", () => {
    afficher()

    expect(screen.getByRole("heading", { name: "La Peste" })).toBeInTheDocument()
    expect(screen.getByText("Albert Camus")).toBeInTheDocument()
    expect(screen.getByText(/En rayon : Médiathèque de la Gare/)).toBeInTheDocument()
  })

  it("propose par défaut le retrait dans la médiathèque préférée", async () => {
    const { utilisateur } = afficher()

    await utilisateur.click(screen.getByRole("button", { name: "Réserver" }))

    expect(screen.getByText("Médiathèque des Tilleuls")).toBeInTheDocument()
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument()
  })

  it("réserve sans préciser de lieu quand on garde la médiathèque préférée", async () => {
    const { onReserver, utilisateur } = afficher()

    await utilisateur.click(screen.getByRole("button", { name: "Réserver" }))
    await utilisateur.click(screen.getByRole("button", { name: "Confirmer la réservation" }))

    expect(onReserver).toHaveBeenCalledWith(livre, undefined)
  })

  it("« Changer » permet de retirer ailleurs", async () => {
    const { onReserver, utilisateur } = afficher()

    await utilisateur.click(screen.getByRole("button", { name: "Réserver" }))
    await utilisateur.click(screen.getByRole("button", { name: "Changer" }))
    await utilisateur.click(screen.getByRole("combobox", { name: "Retrait à" }))
    await utilisateur.click(await screen.findByRole("option", { name: "Médiathèque de la Gare" }))
    await utilisateur.click(screen.getByRole("button", { name: "Confirmer la réservation" }))

    expect(onReserver).toHaveBeenCalledWith(livre, "gare")
  })

  it("se referme quand la réservation est acceptée", async () => {
    const { utilisateur } = afficher()

    await utilisateur.click(screen.getByRole("button", { name: "Réserver" }))
    await utilisateur.click(screen.getByRole("button", { name: "Confirmer la réservation" }))

    expect(screen.getByRole("button", { name: "Réserver" })).toBeInTheDocument()
  })

  it("affiche le refus dans la carte et reste ouverte", async () => {
    const refus = "Vous avez déjà 5 réservations actives, le maximum pour votre profil"
    const { utilisateur } = afficher(vi.fn().mockResolvedValue({ acceptee: false, message: refus }))

    await utilisateur.click(screen.getByRole("button", { name: "Réserver" }))
    await utilisateur.click(screen.getByRole("button", { name: "Confirmer la réservation" }))

    expect(screen.getByRole("alert")).toHaveTextContent(refus)
    expect(screen.getByRole("button", { name: "Confirmer la réservation" })).toBeInTheDocument()
  })

  it("« Retour » referme sans réserver", async () => {
    const { onReserver, utilisateur } = afficher()

    await utilisateur.click(screen.getByRole("button", { name: "Réserver" }))
    await utilisateur.click(screen.getByRole("button", { name: "Retour" }))

    expect(onReserver).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "Réserver" })).toBeInTheDocument()
  })
})
