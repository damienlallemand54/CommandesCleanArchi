import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import type { Livre, Reservation } from "@/api/types"
import { BadgeStatut } from "@/components/BadgeStatut"
import { JaugeQuota } from "@/components/JaugeQuota"
import { LigneReservation } from "@/components/LigneReservation"
import { ListeLivres } from "@/components/ListeLivres"

describe("JaugeQuota", () => {
  it("affiche les réservations actives sur le plafond", () => {
    render(<JaugeQuota actives={4} plafond={5} />)

    expect(screen.getByText("4 sur 5")).toBeInTheDocument()
    expect(screen.getByRole("progressbar")).not.toHaveClass("*:data-[slot=progress-indicator]:bg-destructive")
  })

  it("passe au rouge quand le plafond est atteint", () => {
    render(<JaugeQuota actives={5} plafond={5} />)

    expect(screen.getByRole("progressbar")).toHaveClass("*:data-[slot=progress-indicator]:bg-destructive")
  })
})

describe("BadgeStatut", () => {
  it.each([
    ["Active", "Active"],
    ["Retiree", "Retirée"],
    ["Annulee", "Annulée"],
  ] as const)("affiche le statut %s en français", (statut, libelle) => {
    render(<BadgeStatut statut={statut} />)

    expect(screen.getByText(libelle)).toBeInTheDocument()
  })
})

describe("LigneReservation", () => {
  const reservation: Reservation = {
    numero: "1",
    livre: { titre: "Germinal", auteur: "Émile Zola" },
    retrait: { id: "tilleuls", nom: "Médiathèque des Tilleuls" },
    statut: "Active",
  }

  it("permet d'annuler une réservation active", async () => {
    const onAnnuler = vi.fn()
    render(<LigneReservation reservation={reservation} onAnnuler={onAnnuler} />)

    await userEvent.click(screen.getByRole("button", { name: "Annuler" }))

    expect(onAnnuler).toHaveBeenCalledWith(reservation)
  })

  it.each(["Annulee", "Retiree"] as const)("ne propose pas d'annuler une réservation %s", (statut) => {
    render(<LigneReservation reservation={{ ...reservation, statut }} onAnnuler={vi.fn()} />)

    expect(screen.queryByRole("button", { name: "Annuler" })).not.toBeInTheDocument()
  })
})

describe("ListeLivres", () => {
  const mediatheque = { id: "gare", nom: "Médiathèque de la Gare" }
  const livres: Livre[] = [
    { id: "etranger", titre: "L'Étranger", auteur: "Albert Camus", mediatheque },
    { id: "peste", titre: "La Peste", auteur: "Albert Camus", mediatheque },
  ]
  const proprietes = { mediatheques: [mediatheque], mediathequePrefereeId: "gare", onReserver: vi.fn() }

  it("résume le nombre de livres trouvés", () => {
    render(<ListeLivres livres={livres} enCours={false} recherche="camus" {...proprietes} />)

    expect(screen.getByText("2 livres pour « camus »")).toBeInTheDocument()
    expect(screen.getAllByRole("button", { name: "Réserver" })).toHaveLength(2)
  })

  it("annonce qu'aucun livre ne correspond", () => {
    render(<ListeLivres livres={[]} enCours={false} recherche="introuvable" {...proprietes} />)

    expect(screen.getByText("Aucun livre ne correspond à cette recherche")).toBeInTheDocument()
  })

  it("garde la liste affichée pendant une nouvelle recherche", () => {
    render(<ListeLivres livres={livres} enCours recherche="camus" {...proprietes} />)

    expect(screen.getByRole("heading", { name: "La Peste" })).toBeInTheDocument()
  })
})
