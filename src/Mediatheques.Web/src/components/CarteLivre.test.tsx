import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import type { Livre } from "@/api/types"
import { CarteLivre } from "@/components/CarteLivre"

const livre: Livre = {
  id: "peste",
  titre: "La Peste",
  auteur: "Albert Camus",
  isbn: "9782070360420",
  couverture: null,
  mediatheque: { id: "gare", nom: "Médiathèque de la Gare" },
}

describe("CarteLivre", () => {
  it("présente le livre et où il est en rayon", () => {
    render(<CarteLivre livre={livre} onReserver={vi.fn()} />)

    expect(screen.getByRole("heading", { name: "La Peste" })).toBeInTheDocument()
    expect(screen.getByText("Albert Camus")).toBeInTheDocument()
    expect(screen.getByText("En rayon à la Médiathèque de la Gare")).toBeInTheDocument()
  })

  it("demande la réservation du livre", async () => {
    const onReserver = vi.fn()
    render(<CarteLivre livre={livre} onReserver={onReserver} />)

    await userEvent.click(screen.getByRole("button", { name: "Réserver La Peste" }))

    expect(onReserver).toHaveBeenCalledWith(livre)
  })
})
