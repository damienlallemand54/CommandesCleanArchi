import { useEffect, useEffectEvent, useState } from "react"
import { Link, useSearchParams } from "react-router"
import { api } from "@/api/client"
import { CarteLivre } from "@/components/CarteLivre"
import { ChampRecherche } from "@/components/ChampRecherche"
import { Skeleton } from "@/components/ui/skeleton"
import { useChargement } from "@/hooks/useChargement"
import { useValeurDifferee } from "@/hooks/useValeurDifferee"
import { compter } from "@/lib/libelles"
import { cn } from "@/lib/utils"
import { usePortail } from "@/portail/contexte"

/** Délai sans frappe avant de chercher : assez court pour paraître immédiat, assez long pour ne pas chercher à chaque lettre. */
const DELAI_SAISIE = 250

/** Le catalogue du réseau. La recherche vit dans l'adresse (?q=) : on peut la partager, et le retour arrière la retrouve. */
export function Catalogue() {
  const { usager, mediatheques, reserver } = usePortail()
  const [parametres, setParametres] = useSearchParams()
  const q = parametres.get("q") ?? ""

  // La saisie suit l'adresse quand celle-ci change d'ailleurs (lien de l'en-tête, retour arrière).
  const [texte, setTexte] = useState(q)
  const [qConnu, setQConnu] = useState(q)
  if (q !== qConnu) {
    setQConnu(q)
    setTexte(q)
  }

  const chercher = (recherche: string, remplacer: boolean) =>
    setParametres(recherche ? { q: recherche } : {}, { replace: remplacer })

  // Seule la saisie stabilisée déclenche une recherche ; elle remplace l'adresse au lieu d'empiler l'historique.
  const texteStable = useValeurDifferee(texte, DELAI_SAISIE)
  const suivreLaSaisie = useEffectEvent((saisie: string) => {
    if (saisie !== qConnu) chercher(saisie, true)
  })
  useEffect(() => suivreLaSaisie(texteStable), [texteStable])

  const recherche = q.trim()
  const resultats = useChargement(
    async () => ({ recherche, livres: await api.livres(recherche) }),
    `livres:${recherche}`,
  )

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <h1 className="text-4xl font-medium tracking-[-0.02em] sm:text-5xl">Catalogue</h1>
      <ChampRecherche
        valeur={texte}
        onChange={setTexte}
        onValider={(saisie) => chercher(saisie, false)}
        className="mt-7 max-w-2xl"
      />

      <div aria-live="polite" className="mt-10">
        {resultats.donnees === undefined ? (
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="aspect-[2/3] rounded-[3px]" />
            ))}
          </div>
        ) : resultats.donnees.livres.length === 0 ? (
          <div className="border-t py-12">
            <p className="font-heading text-2xl">Aucun livre ne correspond à « {resultats.donnees.recherche} »</p>
            <p className="mt-3 text-muted-foreground">
              Vérifiez l'orthographe, cherchez un seul mot, ou{" "}
              <Link to="/catalogue" className="font-semibold text-primary underline underline-offset-4">
                parcourez tout le catalogue
              </Link>
            </p>
          </div>
        ) : (
          <>
            <p className="border-b pb-3 text-sm text-muted-foreground">
              {resultats.donnees.recherche
                ? `${compter(resultats.donnees.livres.length, "titre")} pour « ${resultats.donnees.recherche} »`
                : `${compter(resultats.donnees.livres.length, "titre")} dans le réseau`}
            </p>
            <div
              className={cn(
                "mt-8 grid grid-cols-2 gap-x-6 gap-y-12 transition-opacity sm:grid-cols-3 lg:grid-cols-5",
                resultats.enCours && "opacity-55",
              )}
            >
              {resultats.donnees.livres.map((livre, i) => (
                <CarteLivre
                  key={livre.id}
                  livre={livre}
                  mediatheques={mediatheques}
                  mediathequePrefereeId={usager?.mediathequePrefereeId}
                  onReserver={reserver}
                  className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:fill-mode-both"
                  style={{ animationDelay: `${Math.min(i, 10) * 35}ms` }}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
