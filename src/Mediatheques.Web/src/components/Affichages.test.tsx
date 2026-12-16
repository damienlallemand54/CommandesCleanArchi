import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import type { Reservation } from "@/api/types"
import { BadgeStatut } from "@/components/BadgeStatut"
import { JaugeQuota } from "@/components/JaugeQuota"
import { LigneReservation } from "@/components/LigneReservation"

describe("JaugeQuota", () => {
  it("mesure les réservations actives sur le plafond", () => {
    render(<JaugeQuota actives={4} plafond={5} />)

    const jauge = screen.getByRole("meter", { name: "4 réservations actives sur 5" })
    expect(jauge).toHaveAttribute("aria-valuenow", "4")
    expect(jauge).toHaveAttribute("aria-valuemax", "5")
    expect(jauge).not.toHaveAttribute("data-plein")
  })

  it("peut se passer de légende quand le texte autour la donne déjà", () => {
    render(<JaugeQuota actives={4} plafond={5} legende={false} />)

    expect(screen.getByRole("meter", { name: "4 réservations actives sur 5" })).toBeInTheDocument()
    expect(screen.queryByText(/sur 5 réservations/)).not.toBeInTheDocument()
  })

  it("signale le plafond atteint", () => {
    render(<JaugeQuota actives={5} plafond={5} />)

    expect(screen.getByRole("meter")).toHaveAttribute("data-plein")
    expect(screen.getByText("Plafond atteint")).toBeInTheDocument()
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
    livre: { titre: "Germinal", auteur: "Émile Zola", couverture: null },
    retrait: { id: "tilleuls", nom: "Médiathèque des Tilleuls" },
    statut: "Active",
  }

  it("présente le livre et son lieu de retrait", () => {
    render(<LigneReservation reservation={reservation} onAnnuler={vi.fn()} />)

    expect(screen.getByText("Germinal")).toBeInTheDocument()
    expect(screen.getByText("Émile Zola")).toBeInTheDocument()
    expect(screen.getByText("À retirer à la Médiathèque des Tilleuls")).toBeInTheDocument()
  })

  it("demande confirmation avant d'annuler une réservation active", async () => {
    const onAnnuler = vi.fn()
    render(<LigneReservation reservation={reservation} onAnnuler={onAnnuler} />)

    await userEvent.click(screen.getByRole("button", { name: "Annuler Germinal" }))
    expect(onAnnuler).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: "Annuler la réservation" }))

    expect(onAnnuler).toHaveBeenCalledWith(reservation)
  })

  it.each(["Annulee", "Retiree"] as const)("ne propose pas d'annuler une réservation %s", (statut) => {
    render(<LigneReservation reservation={{ ...reservation, statut }} onAnnuler={vi.fn()} />)

    expect(screen.queryByRole("button", { name: /Annuler/ })).not.toBeInTheDocument()
  })
})
