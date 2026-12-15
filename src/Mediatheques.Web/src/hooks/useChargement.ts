import { useCallback, useEffect, useEffectEvent, useState } from "react"

interface Chargement<T> {
  donnees: T | undefined
  enCours: boolean
  enErreur: boolean
  recharger: () => void
}

interface Etat<T> {
  cle?: string
  donnees?: T
  enErreur: boolean
}

/**
 * Charge une donnée du serveur, et la recharge quand sa clé change (ex. `livres:hugo`).
 * Les données précédentes restent affichées pendant le chargement suivant.
 * Seule la dernière demande compte : une réponse arrivée en retard est ignorée.
 */
export function useChargement<T>(charger: () => Promise<T>, cle: string): Chargement<T> {
  const [version, setVersion] = useState(0)
  const [etat, setEtat] = useState<Etat<T>>({ enErreur: false })
  const cleComplete = `${cle}#${version}`

  const lancer = useEffectEvent(() => charger())

  useEffect(() => {
    let actuel = true
    lancer()
      .then((donnees) => actuel && setEtat({ cle: cleComplete, donnees, enErreur: false }))
      .catch(() => actuel && setEtat((precedent) => ({ ...precedent, cle: cleComplete, enErreur: true })))
    return () => {
      actuel = false
    }
  }, [cleComplete])

  const recharger = useCallback(() => setVersion((v) => v + 1), [])

  return { donnees: etat.donnees, enCours: etat.cle !== cleComplete, enErreur: etat.enErreur, recharger }
}
