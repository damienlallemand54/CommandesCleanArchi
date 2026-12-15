import { beforeEach, describe, expect, it, vi } from "vitest"
import { toast } from "sonner"
import { executerAction } from "@/lib/actions"
import { SERVICE_INDISPONIBLE } from "@/lib/libelles"

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

describe("executerAction", () => {
  beforeEach(() => vi.clearAllMocks())

  it("confirme une action acceptée", async () => {
    const issue = await executerAction(async () => ({ acceptee: true }), "Réservé")

    expect(issue).toEqual({ acceptee: true })
    expect(toast.success).toHaveBeenCalledWith("Réservé")
  })

  it("annonce un refus en notification par défaut", async () => {
    const issue = await executerAction(async () => ({ acceptee: false, motif: "AnnulationImpossible" }), "Annulée")

    expect(issue).toEqual({ acceptee: false, message: "Cette réservation ne peut plus être annulée" })
    expect(toast.error).toHaveBeenCalledWith("Cette réservation ne peut plus être annulée")
  })

  it("laisse l'appelant afficher le refus, avec le plafond de l'usager", async () => {
    const issue = await executerAction(async () => ({ acceptee: false, motif: "PlafondAtteint" }), "Réservé", {
      plafond: 5,
      refusEnNotification: false,
    })

    expect(issue).toEqual({
      acceptee: false,
      message: "Vous avez déjà 5 réservations actives, le maximum pour votre profil",
    })
    expect(toast.error).not.toHaveBeenCalled()
  })

  it("annonce une panne du service", async () => {
    const issue = await executerAction(() => Promise.reject(new Error("panne")), "Réservé")

    expect(issue).toEqual({ acceptee: false, message: SERVICE_INDISPONIBLE })
    expect(toast.error).toHaveBeenCalledWith(SERVICE_INDISPONIBLE)
    expect(toast.success).not.toHaveBeenCalled()
  })
})
