import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { ChampRecherche } from "@/components/ChampRecherche"

function Champ({ onValider = vi.fn() }: { onValider?: (texte: string) => void }) {
  const [texte, setTexte] = useState("hugo")
  return <ChampRecherche valeur={texte} onChange={setTexte} onValider={onValider} />
}

describe("ChampRecherche", () => {
  it("valide la saisie avec Entrée", async () => {
    const onValider = vi.fn()
    render(<Champ onValider={onValider} />)

    await userEvent.type(screen.getByRole("searchbox", { name: "Titre ou auteur" }), " victor{Enter}")

    expect(onValider).toHaveBeenCalledWith("hugo victor")
  })

  it("s'efface d'un clic", async () => {
    render(<Champ />)

    await userEvent.click(screen.getByRole("button", { name: "Effacer la recherche" }))

    expect(screen.getByRole("searchbox", { name: "Titre ou auteur" })).toHaveValue("")
    expect(screen.queryByRole("button", { name: "Effacer la recherche" })).not.toBeInTheDocument()
  })

  it("prend le focus avec la touche /", async () => {
    render(<Champ />)

    await userEvent.keyboard("/")

    expect(screen.getByRole("searchbox", { name: "Titre ou auteur" })).toHaveFocus()
    expect(screen.getByRole("searchbox", { name: "Titre ou auteur" })).toHaveValue("hugo")
  })
})
