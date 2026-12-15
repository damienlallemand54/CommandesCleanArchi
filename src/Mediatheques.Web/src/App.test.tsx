import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"
import { beforeEach, describe, expect, it } from "vitest"
import App from "@/App"
import { simulerApi } from "@/test/api"

type Serveur = ReturnType<typeof simulerApi>

interface Options {
  /** L'usager connecté au départ ; null : personne. Léa par défaut. */
  connecte?: string | null
  /** Ajuste les réponses du serveur avant le premier appel. */
  preparer?: (serveur: Serveur) => void
}

function afficher(chemin: string, { connecte = "lea", preparer }: Options = {}) {
  if (connecte) localStorage.setItem("usager", connecte)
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

  it("montre la médiathèque de l'usager et permet d'en changer", async () => {
    const { serveur, utilisateur } = afficher("/")

    const choix = await enTete().findByRole("combobox", { name: "Ma médiathèque" })
    expect(choix).toHaveTextContent("Médiathèque des Tilleuls")
    await utilisateur.click(choix)
    await utilisateur.click(await screen.findByRole("option", { name: "Médiathèque de la Gare" }))

    expect(serveur.choisirMediatheque).toHaveBeenCalledWith("lea", "gare")
  })

  it("se déconnecte depuis le menu de l'usager", async () => {
    const { utilisateur } = afficher("/")

    await utilisateur.click(await enTete().findByRole("button", { name: "Léa, profil étudiant" }))
    await utilisateur.click(await screen.findByRole("menuitem", { name: "Se déconnecter" }))

    expect(enTete().getByRole("button", { name: "Se connecter" })).toBeInTheDocument()
    expect(enTete().queryByRole("combobox", { name: "Ma médiathèque" })).not.toBeInTheDocument()
    expect(localStorage.getItem("usager")).toBeNull()
  })

  it("prévient quand le service ne répond pas", async () => {
    afficher("/", { preparer: (serveur) => serveur.usagers.mockRejectedValue(new Error("panne")) })

    expect(await screen.findByText("Le service ne répond pas, réessayez dans un instant")).toBeInTheDocument()
  })
})

describe("finitions", () => {
  it("une adresse inconnue mène à une page introuvable, avec le cadre du portail", async () => {
    afficher("/livres-introuvables")

    expect(await screen.findByRole("heading", { level: 1, name: "Cette page n'existe pas" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Parcourir le catalogue" })).toHaveAttribute("href", "/catalogue")
    expect(screen.getByRole("banner")).toBeInTheDocument()
  })

  it.each([
    ["/", "Réseau des médiathèques"],
    ["/catalogue", "Catalogue"],
    ["/mon-espace", "Mon espace"],
    ["/livres-introuvables", "Page introuvable"],
  ])("l'onglet de %s porte le nom de la page", async (chemin, titre) => {
    afficher(chemin)

    await waitFor(() => expect(document.title).toBe(titre))
  })

  it("propose de réessayer quand le service ne répond pas", async () => {
    const { utilisateur } = afficher("/", {
      preparer: (serveur) => serveur.usagers.mockRejectedValueOnce(new Error("panne")),
    })

    await utilisateur.click(await screen.findByRole("button", { name: "Réessayer" }))

    expect(await screen.findByRole("searchbox", { name: "Titre ou auteur" })).toBeInTheDocument()
  })
})

describe("pied de page", () => {
  const pied = () => within(screen.getByRole("contentinfo"))

  it("mène aux pages du portail", async () => {
    afficher("/")

    expect(pied().getByRole("link", { name: "Accueil" })).toHaveAttribute("href", "/")
    expect(pied().getByRole("link", { name: "Catalogue" })).toHaveAttribute("href", "/catalogue")
    expect(pied().getByRole("link", { name: "Mes réservations" })).toHaveAttribute("href", "/mon-espace")
  })

  it("tient sur une seule bande, sans titres de colonnes", async () => {
    afficher("/")

    expect(pied().queryByRole("heading")).not.toBeInTheDocument()
  })

  it("crédite les couvertures, et rien d'autre", async () => {
    afficher("/")

    expect(pied().getByRole("link", { name: "Open Library" })).toHaveAttribute("href", "https://openlibrary.org")
    expect(pied().queryByText(/Literata|démonstration/)).not.toBeInTheDocument()
    expect(await screen.findAllByText("Médiathèque du Campus")).toHaveLength(1)
  })
})

describe("sans être connecté", () => {
  it("propose de se connecter, sans compteur ni médiathèque", async () => {
    const { serveur } = afficher("/", { connecte: null })

    expect(await enTete().findByRole("button", { name: "Se connecter" })).toBeInTheDocument()
    expect(enTete().getByRole("link", { name: "Mes réservations" })).toBeInTheDocument()
    expect(serveur.reservations).not.toHaveBeenCalled()
  })

  it("se connecte avec un compte de démonstration", async () => {
    const { serveur, utilisateur } = afficher("/", { connecte: null })

    await utilisateur.click(await enTete().findByRole("button", { name: "Se connecter" }))
    await utilisateur.click(within(await screen.findByRole("dialog")).getByRole("button", { name: /Sam/ }))

    expect(serveur.reservations).toHaveBeenCalledWith("sam")
    expect(localStorage.getItem("usager")).toBe("sam")
    expect(await enTete().findByRole("button", { name: "Sam, profil enseignant" })).toBeInTheDocument()
  })

  it("invite à se connecter pour réserver, puis reprend la réservation", async () => {
    const { serveur, utilisateur } = afficher("/catalogue?q=etranger", { connecte: null })

    await utilisateur.click(await screen.findByRole("button", { name: "Réserver L'Étranger" }))
    const connexion = within(await screen.findByRole("dialog", { name: "Connectez-vous pour réserver" }))
    await utilisateur.click(connexion.getByRole("button", { name: /Léa/ }))

    const reservation = within(await screen.findByRole("dialog", { name: "Réserver « L'Étranger »" }))
    expect(reservation.getByText("Médiathèque des Tilleuls")).toBeInTheDocument()
    await utilisateur.click(reservation.getByRole("button", { name: "Confirmer la réservation" }))

    expect(serveur.reserver).toHaveBeenCalledWith({ usagerId: "lea", livreId: "etranger", mediathequeRetraitId: undefined })
  })

  it("reprend la réservation même si le livre quitte la page à la connexion", async () => {
    // Sur l'accueil, la sélection « À découvrir » devient celle de la médiathèque de l'usager une fois connecté.
    const { utilisateur } = afficher("/", { connecte: null })

    await utilisateur.click(await screen.findByRole("button", { name: "Réserver L'Étranger" }))
    await utilisateur.click(within(await screen.findByRole("dialog")).getByRole("button", { name: /Léa/ }))

    expect(await screen.findByRole("dialog", { name: "Réserver « L'Étranger »" })).toBeInTheDocument()
  })

  it("ne réserve rien si l'on renonce à se connecter", async () => {
    const { serveur, utilisateur } = afficher("/catalogue?q=etranger", { connecte: null })

    await utilisateur.click(await screen.findByRole("button", { name: "Réserver L'Étranger" }))
    await utilisateur.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Fermer" }))

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(serveur.reserver).not.toHaveBeenCalled()
  })

  it("invite à se connecter pour voir ses réservations", async () => {
    const { utilisateur } = afficher("/mon-espace", { connecte: null })

    expect(await screen.findByText("Connectez-vous pour voir vos réservations")).toBeInTheDocument()
    await utilisateur.click(within(screen.getByRole("main")).getByRole("button", { name: "Se connecter" }))
    await utilisateur.click(within(await screen.findByRole("dialog")).getByRole("button", { name: /Léa/ }))

    expect(await screen.findByRole("region", { name: "En cours" })).toBeInTheDocument()
  })
})

describe("accueil", () => {
  it("présente le réseau à partir de ses données", async () => {
    afficher("/")

    expect(await screen.findByText(/4 titres/)).toBeInTheDocument()
    const reseau = within(screen.getByRole("region", { name: "Les médiathèques du réseau" }))
    expect(await reseau.findByText("Médiathèque du Campus")).toBeInTheDocument()
  })

  it("rappelle à l'usager où il en est", async () => {
    afficher("/")

    expect(await screen.findByText(/Léa, vous avez 2 réservations actives sur 5/)).toBeInTheDocument()
  })

  it("montre ce qui est en rayon à la médiathèque de l'usager", async () => {
    afficher("/")

    const rayon = within(await screen.findByRole("region", { name: "En rayon à la Médiathèque des Tilleuls" }))
    expect(await rayon.findByRole("heading", { name: "Germinal" })).toBeInTheDocument()
    expect(rayon.getByRole("heading", { name: "Les Misérables" })).toBeInTheDocument()
    expect(rayon.queryByRole("heading", { name: "La Peste" })).not.toBeInTheDocument()
  })

  it("sans connexion, fait découvrir le réseau", async () => {
    afficher("/", { connecte: null })

    const rayon = within(await screen.findByRole("region", { name: "À découvrir dans le réseau" }))
    expect(await rayon.findByRole("heading", { name: "La Peste" })).toBeInTheDocument()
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
    const { utilisateur } = afficher("/catalogue?q=etranger", {
      preparer: (serveur) => serveur.reserver.mockResolvedValue({ acceptee: false, motif: "PlafondAtteint" }),
    })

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

  it("annule une réservation après confirmation", async () => {
    const { serveur, utilisateur } = afficher("/mon-espace")

    await utilisateur.click(await screen.findByRole("button", { name: "Annuler Germinal" }))
    const fenetre = within(await screen.findByRole("alertdialog", { name: "Annuler la réservation de « Germinal » ?" }))
    await utilisateur.click(fenetre.getByRole("button", { name: "Annuler la réservation" }))

    expect(serveur.annuler).toHaveBeenCalledWith("r1")
  })

  it("garde la réservation si l'on se ravise", async () => {
    const { serveur, utilisateur } = afficher("/mon-espace")

    await utilisateur.click(await screen.findByRole("button", { name: "Annuler Germinal" }))
    await utilisateur.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Garder ma réservation" }))

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
    expect(serveur.annuler).not.toHaveBeenCalled()
  })

  it("rappelle où les livres attendent l'usager", async () => {
    afficher("/mon-espace")

    expect(await screen.findByText(/vos livres vous attendent à la Médiathèque des Tilleuls/)).toBeInTheDocument()
  })
})
