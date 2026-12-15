import { act, renderHook, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { useChargement } from "@/hooks/useChargement"

/** Une promesse que le test résout quand il veut. */
function differee<T>() {
  let resoudre!: (valeur: T) => void
  const promesse = new Promise<T>((r) => (resoudre = r))
  return { promesse, resoudre }
}

describe("useChargement", () => {
  it("charge les données puis indique la fin du chargement", async () => {
    const { result } = renderHook(() => useChargement(async () => "Léa", "usager"))

    expect(result.current.enCours).toBe(true)
    await waitFor(() => expect(result.current.donnees).toBe("Léa"))
    expect(result.current.enCours).toBe(false)
    expect(result.current.enErreur).toBe(false)
  })

  it("signale une erreur de chargement", async () => {
    const { result } = renderHook(() => useChargement(() => Promise.reject(new Error("panne")), "usager"))

    await waitFor(() => expect(result.current.enErreur).toBe(true))
  })

  it("ignore une réponse arrivée après qu'on a changé de demande", async () => {
    const lente = differee<string>()
    const rapide = differee<string>()
    const reponses: Record<string, Promise<string>> = { hugo: lente.promesse, zola: rapide.promesse }

    const { result, rerender } = renderHook(({ texte }) => useChargement(() => reponses[texte], texte), {
      initialProps: { texte: "hugo" },
    })
    rerender({ texte: "zola" })

    await act(async () => rapide.resoudre("Germinal"))
    await act(async () => lente.resoudre("Les Misérables"))

    expect(result.current.donnees).toBe("Germinal")
  })

  it("recharger relance le chargement", async () => {
    const charger = vi.fn().mockResolvedValueOnce(4).mockResolvedValueOnce(5)
    const { result } = renderHook(() => useChargement(charger, "reservations"))
    await waitFor(() => expect(result.current.donnees).toBe(4))

    act(() => result.current.recharger())

    await waitFor(() => expect(result.current.donnees).toBe(5))
    expect(charger).toHaveBeenCalledTimes(2)
  })
})
