import type { Livre, Mediatheque } from "@/api/types"
import type { Issue } from "@/lib/actions"
import { CarteLivre } from "@/components/CarteLivre"
import { Skeleton } from "@/components/ui/skeleton"

interface ListeLivresProps {
  livres: Livre[] | undefined
  enCours: boolean
  recherche: string
  mediatheques: Mediatheque[]
  mediathequePrefereeId: string | undefined
  onReserver: (livre: Livre, mediathequeRetraitId: string | undefined) => Promise<Issue>
}

export function ListeLivres({ livres, enCours, recherche, ...carte }: ListeLivresProps) {
  if (enCours && !livres) {
    return (
      <div className="grid gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </div>
    )
  }

  if (!livres?.length) {
    return <p className="py-8 text-center text-muted-foreground">Aucun livre ne correspond à cette recherche</p>
  }

  const pluriel = livres.length > 1 ? "s" : ""
  return (
    <div className="grid gap-3">
      <p className="text-sm text-muted-foreground">
        {recherche ? `${livres.length} livre${pluriel} pour « ${recherche} »` : `${livres.length} livres dans le réseau`}
      </p>
      {livres.map((livre) => (
        <CarteLivre key={livre.id} livre={livre} {...carte} />
      ))}
    </div>
  )
}
