import { describe, expect, it, vi } from "vitest"
import { api, ErreurService } from "@/api/client"

function repondre(statut: number, corps?: unknown) {
  return vi.fn().mockResolvedValue(new Response(corps === undefined ? null : JSON.stringify(corps), { status: statut }))
}

describe("client API", () => {
  it("lit et renvoie les données", async () => {
    vi.stubGlobal("fetch", repondre(200, [{ id: "lea", nom: "Léa" }]))

    await expect(api.usagers()).resolves.toEqual([{ id: "lea", nom: "Léa" }])
  })

  it("encode le texte recherché dans l'adresse", async () => {
    const fetch = repondre(200, [])
    vi.stubGlobal("fetch", fetch)

    await api.livres("l'étranger & co")

    expect(fetch).toHaveBeenCalledWith(`/api/livres?recherche=${encodeURIComponent("l'étranger & co")}`)
  })

  it("signale une lecture en échec comme une panne du service", async () => {
    vi.stubGlobal("fetch", repondre(500))

    await expect(api.mediatheques()).rejects.toBeInstanceOf(ErreurService)
  })

  it("signale un réseau injoignable comme une panne du service", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("réseau")))

    await expect(api.usagers()).rejects.toBeInstanceOf(ErreurService)
  })

  it("une action acceptée renvoie acceptee", async () => {
    vi.stubGlobal("fetch", repondre(201, { acceptee: true }))

    await expect(api.reserver({ usagerId: "lea", livreId: "peste" })).resolves.toEqual({ acceptee: true })
  })

  it("un 422 est un refus métier avec son motif, pas une panne", async () => {
    vi.stubGlobal("fetch", repondre(422, { acceptee: false, motif: "PlafondAtteint" }))

    await expect(api.reserver({ usagerId: "lea", livreId: "peste" })).resolves.toEqual({
      acceptee: false,
      motif: "PlafondAtteint",
    })
  })

  it("envoie la demande de réservation en JSON", async () => {
    const fetch = repondre(201, {})
    vi.stubGlobal("fetch", fetch)

    await api.reserver({ usagerId: "lea", livreId: "peste", mediathequeRetraitId: "gare" })

    const [chemin, options] = fetch.mock.calls[0]
    expect(chemin).toBe("/api/reservations")
    expect(options.method).toBe("POST")
    expect(JSON.parse(options.body)).toEqual({ usagerId: "lea", livreId: "peste", mediathequeRetraitId: "gare" })
  })

  it("une action en erreur serveur est une panne du service", async () => {
    vi.stubGlobal("fetch", repondre(500))

    await expect(api.annuler("123")).rejects.toBeInstanceOf(ErreurService)
  })
})
