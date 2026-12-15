import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useValeurDifferee } from "@/hooks/useValeurDifferee"

describe("useValeurDifferee", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("rend d'abord la valeur de départ", () => {
    const { result } = renderHook(() => useValeurDifferee("hugo", 250))

    expect(result.current).toBe("hugo")
  })

  it("ne suit la saisie qu'une fois le délai écoulé sans nouvelle frappe", () => {
    const { result, rerender } = renderHook(({ valeur }) => useValeurDifferee(valeur, 250), {
      initialProps: { valeur: "" },
    })

    rerender({ valeur: "h" })
    act(() => vi.advanceTimersByTime(200))
    rerender({ valeur: "hu" })
    act(() => vi.advanceTimersByTime(200))
    expect(result.current).toBe("")

    act(() => vi.advanceTimersByTime(50))
    expect(result.current).toBe("hu")
  })
})
