import { describe, expect, it } from "vitest"
import { nomSurCouverture, TEINTES, teinteCouverture } from "@/lib/couvertures"
import { compter } from "@/lib/libelles"

describe("nomSurCouverture", () => {
  it.each([
    ["Albert Camus", "Camus"],
    ["Antoine de Saint-Exupéry", "Saint-Exupéry"],
    ["Voltaire", "Voltaire"],
    [" Victor  Hugo ", "Hugo"],
  ])("imprime « %s » sous la forme « %s »", (auteur, nom) => {
    expect(nomSurCouverture(auteur)).toBe(nom)
  })
})

describe("compter", () => {
  it("accorde au singulier et au pluriel", () => {
    expect(compter(1, "titre")).toBe("1 titre")
    expect(compter(4, "titre")).toBe("4 titres")
    expect(compter(0, "titre")).toBe("0 titre")
  })
})

describe("teinteCouverture", () => {
  it("donne toujours la même teinte au même livre", () => {
    expect(teinteCouverture("germinal")).toBe(teinteCouverture("germinal"))
  })

  it("choisit parmi les teintes du réseau", () => {
    for (const id of ["etranger", "peste", "miserables", "germinal", "candide", "bel-ami"]) {
      expect(TEINTES).toContain(teinteCouverture(id))
    }
  })

  it("répartit les titres du réseau sur presque toutes les teintes", () => {
    const titres = [
      "L'Étranger", "La Peste", "Les Misérables", "Notre-Dame de Paris", "Germinal", "L'Assommoir",
      "Madame Bovary", "Bel-Ami", "Candide", "Le Rouge et le Noir", "Le Petit Prince", "Le Comte de Monte-Cristo",
      "Les Trois Mousquetaires", "Le Père Goriot", "Les Fleurs du mal", "Vingt Mille Lieues sous les mers",
      "Le Tour du monde en quatre-vingts jours", "Les Liaisons dangereuses",
    ]
    const teintes = new Set(titres.map(teinteCouverture))

    expect(teintes.size).toBeGreaterThanOrEqual(TEINTES.length - 1)
  })
})
