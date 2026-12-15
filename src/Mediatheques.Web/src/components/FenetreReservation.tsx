import { useState } from "react"
import type { Livre, Mediatheque } from "@/api/types"
import { ChampMediatheque } from "@/components/ChampMediatheque"
import { Couverture } from "@/components/Couverture"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Issue } from "@/lib/actions"

interface FenetreReservationProps {
  livre: Livre
  mediatheques: Mediatheque[]
  mediathequePrefereeId: string | undefined
  /** Le refus éventuel est affiché dans la fenêtre, là où l'usager a agi. */
  onReserver: (livre: Livre, mediathequeRetraitId: string | undefined) => Promise<Issue>
  onFermer: () => void
}

/** La réservation d'un livre : où le retirer, puis confirmer. Ouverte par le portail, quelle que soit la page. */
export function FenetreReservation({
  livre,
  mediatheques,
  mediathequePrefereeId,
  onReserver,
  onFermer,
}: FenetreReservationProps) {
  const [autreLieu, setAutreLieu] = useState<string>()
  const [envoi, setEnvoi] = useState(false)
  const [refus, setRefus] = useState<string>()
  const lieuPrefere = mediatheques.find((m) => m.id === mediathequePrefereeId)?.nom

  const confirmer = async () => {
    setEnvoi(true)
    setRefus(undefined)
    const issue = await onReserver(livre, autreLieu)
    setEnvoi(false)
    if (issue.acceptee) onFermer()
    else setRefus(issue.message)
  }

  return (
    <Dialog open onOpenChange={(ouverte) => !ouverte && onFermer()}>
      <DialogContent className="gap-0 rounded-md p-0 sm:max-w-md">
        <div className="flex gap-5 p-6">
          <Couverture titre={livre.titre} auteur={livre.auteur} image={livre.couverture} className="w-24 shrink-0" />
          <DialogHeader className="min-w-0 gap-1 self-center text-left">
            <DialogTitle className="text-xl leading-tight font-semibold">Réserver « {livre.titre} »</DialogTitle>
            <DialogDescription>
              {livre.auteur}, en rayon à la {livre.mediatheque.nom}
            </DialogDescription>
            <p className="text-xs text-muted-foreground tabular-nums">ISBN {livre.isbn}</p>
          </DialogHeader>
        </div>

        <div className="border-t px-6 py-5">
          {autreLieu === undefined ? (
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Retrait à votre médiathèque</p>
                <p className="mt-0.5 font-semibold">{lieuPrefere}</p>
              </div>
              <Button variant="link" className="h-auto px-0" onClick={() => setAutreLieu(mediathequePrefereeId)}>
                Retirer ailleurs
              </Button>
            </div>
          ) : (
            <ChampMediatheque label="Retrait à" mediatheques={mediatheques} valeur={autreLieu} onChange={setAutreLieu} />
          )}
          {refus && (
            <p role="alert" className="mt-4 border-l-2 border-destructive bg-destructive/8 px-3 py-2 text-sm text-destructive">
              {refus}
            </p>
          )}
        </div>

        <DialogFooter className="m-0 rounded-b-md px-6 py-4">
          <DialogClose asChild>
            <Button variant="ghost" className="h-10 px-4" disabled={envoi}>
              Annuler
            </Button>
          </DialogClose>
          <Button className="h-10 px-5" onClick={confirmer} disabled={envoi}>
            Confirmer la réservation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
