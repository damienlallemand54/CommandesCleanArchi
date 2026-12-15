import { useState, type CSSProperties } from "react"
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
import { cn } from "@/lib/utils"

interface CarteLivreProps {
  livre: Livre
  mediatheques: Mediatheque[]
  mediathequePrefereeId: string | undefined
  /** Le refus éventuel est affiché dans la fenêtre, là où l'usager a agi. */
  onReserver: (livre: Livre, mediathequeRetraitId: string | undefined) => Promise<Issue>
  className?: string
  style?: CSSProperties
}

/** Un livre du catalogue : sa couverture, où il est en rayon, et sa réservation. */
export function CarteLivre({ livre, className, style, ...reservation }: CarteLivreProps) {
  const [ouverte, setOuverte] = useState(false)

  return (
    <article className={cn("group flex flex-col", className)} style={style}>
      {/* Raccourci à la souris ; au clavier et pour les lecteurs d'écran, c'est le bouton « Réserver ». */}
      <button type="button" tabIndex={-1} aria-hidden onClick={() => setOuverte(true)} className="cursor-pointer">
        <Couverture
          titre={livre.titre}
          auteur={livre.auteur}
          image={livre.couverture}
          className="transition-transform duration-300 ease-out group-hover:-translate-y-1.5 motion-reduce:transition-none"
        />
      </button>
      <h3 className="mt-3.5 text-[1.05rem] leading-snug font-semibold">{livre.titre}</h3>
      <p className="mt-0.5 text-sm">{livre.auteur}</p>
      <p className="mt-1 mb-3 text-xs text-muted-foreground">En rayon à la {livre.mediatheque.nom}</p>
      <Button
        variant="outline"
        onClick={() => setOuverte(true)}
        aria-label={`Réserver ${livre.titre}`}
        className="mt-auto h-9 self-start px-4"
      >
        Réserver
      </Button>
      {/* Démontée à la fermeture : chaque ouverture repart du lieu préféré. */}
      {ouverte && <FenetreReservation livre={livre} onFermer={() => setOuverte(false)} {...reservation} />}
    </article>
  )
}

interface FenetreReservationProps extends Omit<CarteLivreProps, "className" | "style"> {
  onFermer: () => void
}

function FenetreReservation({ livre, mediatheques, mediathequePrefereeId, onReserver, onFermer }: FenetreReservationProps) {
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
