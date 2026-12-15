import { fireEvent, render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Couverture } from "@/components/Couverture"

const image = "https://covers.openlibrary.org/b/id/15166217-M.jpg"

describe("Couverture", () => {
  it("montre la couverture de l'édition quand elle existe", () => {
    const { container } = render(<Couverture titre="L'Étranger" auteur="Albert Camus" image={image} />)

    expect(container.querySelector("img")).toHaveAttribute("src", image)
  })

  it("imprime le titre en attendant l'image, pour ne jamais montrer de trou", () => {
    const { container } = render(<Couverture titre="L'Étranger" auteur="Albert Camus" image={image} />)

    expect(container).toHaveTextContent("L'Étranger")
  })

  it("garde la couverture imprimée si l'image ne se charge pas", () => {
    const { container } = render(<Couverture titre="L'Étranger" auteur="Albert Camus" image={image} />)

    fireEvent.error(container.querySelector("img")!)

    expect(container.querySelector("img")).toBeNull()
    expect(container).toHaveTextContent("L'Étranger")
  })

  it("sans image, imprime le titre et l'auteur", () => {
    const { container } = render(<Couverture titre="L'Étranger" auteur="Albert Camus" image={null} />)

    expect(container.querySelector("img")).toBeNull()
    expect(container).toHaveTextContent("Camus")
  })
})
