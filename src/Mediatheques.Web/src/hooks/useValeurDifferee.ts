import { useEffect, useState } from "react"

/** Suit `valeur` avec un temps de retard : la nouvelle valeur n'est rendue qu'après `delai` ms sans changement. */
export function useValeurDifferee<T>(valeur: T, delai: number): T {
  const [differee, setDifferee] = useState(valeur)

  useEffect(() => {
    const minuteur = setTimeout(() => setDifferee(valeur), delai)
    return () => clearTimeout(minuteur)
  }, [valeur, delai])

  return differee
}
