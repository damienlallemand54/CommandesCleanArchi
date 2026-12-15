import { useState } from "react"
import { MapPinIcon } from "lucide-react"
import type { Livre, Mediatheque } from "@/api/types"
import { ChampMediatheque } from "@/components/ChampMediatheque"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Issue } from "@/lib/actions"
import { cn } from "@/lib/utils"

interface CarteLivreProps {
  livre: Livre
  mediatheques: Mediatheque[]
  mediathequePrefereeId: string | undefined
  /** Le refus éventuel est affiché dans la carte, là où l'usager a agi. */
  onReserver: (livre: Livre, mediathequeRetraitId: string | undefined) => Promise<Issue>
}

export function CarteLivre({ livre, mediatheques, mediathequePrefereeId, onReserver }: CarteLivreProps) {
  const [ouverte, setOuverte] = useState(false)
  const [autreLieu, setAutreLieu] = useState<string>()
  const [envoi, setEnvoi] = useState(false)
  const [refus, setRefus] = useState<string>()

  const lieuPrefere = mediatheques.find((m) => m.id === mediathequePrefereeId)?.nom

  const fermer = () => {
    setOuverte(false)
    setAutreLieu(undefined)
    setRefus(undefined)
  }

  const confirmer = async () => {
    setEnvoi(true)
    setRefus(undefined)
    const issue = await onReserver(livre, autreLieu)
    setEnvoi(false)
    if (issue.acceptee) fermer()
    else setRefus(issue.message)
  }

  return (
    <Card className={cn("gap-0 px-5 py-4 shadow-none transition-colors", ouverte && "border-input")}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg leading-snug font-semibold">{livre.titre}</h3>
          <p className="text-sm">{livre.auteur}</p>
          <p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPinIcon className="size-3.5" />
            En rayon : {livre.mediatheque.nom}
          </p>
        </div>
        {!ouverte && (
          <Button variant="outline" onClick={() => setOuverte(true)} className="sm:w-auto">
            Réserver
          </Button>
        )}
      </div>

      {ouverte && (
        <>
          <Separator className="my-4" />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            {autreLieu === undefined ? (
              <p className="text-sm text-muted-foreground">
                À retirer à <strong className="font-semibold text-foreground">{lieuPrefere}</strong>
                <Button variant="link" size="sm" className="ml-1 h-auto px-1" onClick={() => setAutreLieu(mediathequePrefereeId)}>
                  Changer
                </Button>
              </p>
            ) : (
              <ChampMediatheque
                label="Retrait à"
                mediatheques={mediatheques}
                valeur={autreLieu}
                onChange={setAutreLieu}
                className="sm:w-72"
              />
            )}
            <div className="flex items-center justify-end gap-2">
              <Button variant="ghost" onClick={fermer} disabled={envoi}>
                Retour
              </Button>
              <Button onClick={confirmer} disabled={envoi}>
                Confirmer la réservation
              </Button>
            </div>
          </div>
          {refus && (
            <p role="alert" className="mt-3 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {refus}
            </p>
          )}
        </>
      )}
    </Card>
  )
}
