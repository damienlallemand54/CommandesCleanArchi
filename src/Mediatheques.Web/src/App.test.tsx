import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"
import { beforeEach, describe, expect, it } from "vitest"
import App from "@/App"
import { simulerApi } from "@/test/api"

type Serveur = ReturnType<typeof simulerApi>

/** Affiche le portail à l'adresse donnée ; `preparer` ajuste les réponses du serveur avant le premier appel. */
function afficher(chemin: string, preparer?: (serveur: Serveur) => void) {
  const serveur = simulerApi()
  preparer?.(serveur)
  render(
    <MemoryRouter initialEntries={[chemin]}>
      <App />
    </MemoryRouter>,
  )
  return { serveur, utilisateur: userEvent.setup() }
}

const enTete = () => within(screen.getByRole("banner"))

beforeEach(() => localStorage.clear())

describe("en-tête", () => {
  it("mène aux trois pages du portail", async () => {
    const { utilisateur } = afficher("/")

    await utilisateur.click(enTete().getByRole("link", { name: "Catalogue" }))
    expect(await screen.findByRole("heading", { level: 1, name: "Catalogue" })).toBeInTheDocument()

    await utilisateur.click(enTete().getByRole("link", { name: /Mes réservations/ }))
    expect(await screen.findByRole("heading", { level: 1, name: "Mon espace" })).toBeInTheDocument()

    await utilisateur.click(enTete().getByRole("link", { name: "Réseau des médiathèques, accueil" }))
    expect(await screen.findByRole("search")).toBeInTheDocument()
  })

  it("compte les réservations actives de l'usager", async () => {
    afficher("/")

    expect(await enTete().findByRole("link", { name: "Mes réservations, 2 actives" })).toBeInTheDocument()
  })

  it("change d'usager et s'en souvient", async () => {
    const { serveur, utilisateur } = afficher("/")

    await utilisateur.click(await enTete().findByRole("combobox", { name: "Choisir l'usager" }))
    await utilisateur.click(await screen.findByRole("option", { name: /Sam/ }))

    expect(serveur.reservations).toHaveBeenLastCalledWith("sam")
    expect(localStorage.getItem("usager")).toBe("sam")
  })

  it("prévient quand le service ne répond pas", async () => {
    afficher("/", (serveur) => serveur.usagers.mockRejectedValue(new Error("panne")))

    expect(await screen.findByText("Le service ne répond pas, réessayez dans un instant")).toBeInTheDocument()
  })
})

describe("accueil", () => {
  it("présente le réseau à partir de ses données", async () => {
    afficher("/")

    expect(await screen.findByText(/4 titres/)).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Les médiathèques du réseau" })).toBeInTheDocument()
    expect(await screen.findByText("Médiathèque du Campus")).toBeInTheDocument()
  })

  it("rappelle à l'usager où il en est", async () => {
    afficher("/")

    expect(await screen.findByText(/Léa, vous avez 2 réservations actives sur 5/)).toBeInTheDocument()
  })

  it("lance une recherche dans le catalogue", async () => {
    const { utilisateur } = afficher("/")

    await utilisateur.type(screen.getByRole("searchbox", { name: "Titre ou auteur" }), "hugo{Enter}")

    expect(await screen.findByRole("heading", { level: 1, name: "Catalogue" })).toBeInTheDocument()
    expect(await screen.findByRole("heading", { name: "Les Misérables" })).toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: "La Peste" })).not.toBeInTheDocument()
  })

  it("propose des auteurs à chercher", async () => {
    const { utilisateur } = afficher("/")

    await utilisateur.click(await screen.findByRole("link", { name: "Albert Camus" }))

    expect(await screen.findByRole("heading", { name: "La Peste" })).toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: "Germinal" })).not.toBeInTheDocument()
  })
})

describe("catalogue", () => {
  it("affiche tout le réseau sans recherche", async () => {
    afficher("/catalogue")

    expect(await screen.findByText("4 titres dans le réseau")).toBeInTheDocument()
  })

  it("reprend la recherche de l'adresse", async () => {
    const { serveur } = afficher("/catalogue?q=camus")

    expect(await screen.findByText("2 titres pour « camus »")).toBeInTheDocument()
    expect(serveur.livres).toHaveBeenCalledWith("camus")
    expect(screen.getByRole("searchbox", { name: "Titre ou auteur" })).toHaveValue("camus")
  })

  it("cherche pendant la saisie", async () => {
    const { utilisateur } = afficher("/catalogue")

    await utilisateur.type(await screen.findByRole("searchbox", { name: "Titre ou auteur" }), "zola")

    expect(await screen.findByText("1 titre pour « zola »")).toBeInTheDocument()
  })

  it("annonce qu'aucun livre ne correspond", async () => {
    afficher("/catalogue?q=introuvable")

    expect(await screen.findByText("Aucun livre ne correspond à « introuvable »")).toBeInTheDocument()
  })

  it("réserve un livre puis met à jour le compteur", async () => {
    const { serveur, utilisateur } = afficher("/catalogue?q=etranger")

    await utilisateur.click(await screen.findByRole("button", { name: "Réserver L'Étranger" }))
    const fenetre = within(await screen.findByRole("dialog"))
    expect(fenetre.getByText("Médiathèque des Tilleuls")).toBeInTheDocument()
    await utilisateur.click(fenetre.getByRole("button", { name: "Confirmer la réservation" }))

    expect(serveur.reserver).toHaveBeenCalledWith({
      usagerId: "lea",
      livreId: "etranger",
      mediathequeRetraitId: undefined,
    })
    expect(serveur.reservations).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("garde la fenêtre ouverte et explique un refus", async () => {
    const { utilisateur } = afficher("/catalogue?q=etranger", (serveur) =>
      serveur.reserver.mockResolvedValue({ acceptee: false, motif: "PlafondAtteint" }),
    )

    await utilisateur.click(await screen.findByRole("button", { name: "Réserver L'Étranger" }))
    await utilisateur.click(await screen.findByRole("button", { name: "Confirmer la réservation" }))

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Vous avez déjà 5 réservations actives, le maximum pour votre profil",
    )
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })
})

describe("mon espace", () => {
  it("liste les réservations, actives en premier", async () => {
    afficher("/mon-espace")

    const actives = within(await screen.findByRole("region", { name: "En cours" }))
    expect(actives.getAllByRole("listitem")).toHaveLength(2)
    const historique = within(screen.getByRole("region", { name: "Historique" }))
    expect(historique.getByText("Les Misérables")).toBeInTheDocument()
  })

  it("annule une réservation active", async () => {
    const { serveur, utilisateur } = afficher("/mon-espace")

    await utilisateur.click(await screen.findByRole("button", { name: "Annuler Germinal" }))

    expect(serveur.annuler).toHaveBeenCalledWith("r1")
  })

  it("change la médiathèque préférée", async () => {
    const { serveur, utilisateur } = afficher("/mon-espace")

    await utilisateur.click(await screen.findByRole("combobox", { name: "Ma médiathèque" }))
    await utilisateur.click(await screen.findByRole("option", { name: "Médiathèque de la Gare" }))

    expect(serveur.choisirMediatheque).toHaveBeenCalledWith("lea", "gare")
  })
})
