import { ChevronRightIcon } from "lucide-react"
import type { Mediatheque, Usager } from "@/api/types"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PROFILS } from "@/lib/libelles"

interface FenetreConnexionProps {
  titre: string
  usagers: Usager[]
  mediatheques: Mediatheque[]
  onChoisir: (usagerId: string) => void
  onFermer: () => void
}

/**
 * La connexion, en attendant l'authentification (séance du 18/01) : on choisit un compte de démonstration.
 * Aucun mot de passe n'est demandé, et la fenêtre le dit.
 */
export function FenetreConnexion({ titre, usagers, mediatheques, onChoisir, onFermer }: FenetreConnexionProps) {
  return (
    <Dialog open onOpenChange={(ouverte) => !ouverte && onFermer()}>
      <DialogContent className="gap-0 rounded-md p-0 sm:max-w-md">
        <DialogHeader className="gap-2 p-6 pb-5 text-left">
          <DialogTitle className="text-2xl leading-tight font-medium">{titre}</DialogTitle>
          <DialogDescription>
            La connexion avec votre carte de lecteur arrive bientôt. En attendant, choisissez un compte de démonstration.
          </DialogDescription>
        </DialogHeader>
        <ul className="grid gap-2 px-6 pb-6">
          {usagers.map((u) => (
            <li key={u.id}>
              <button
                type="button"
                onClick={() => onChoisir(u.id)}
                className="group flex w-full items-center gap-4 rounded-md border bg-card p-4 text-left transition-colors hover:border-primary focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
              >
                <span
                  aria-hidden
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-primary font-heading text-lg font-semibold text-primary-foreground"
                >
                  {u.nom.at(0)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-heading text-lg leading-tight font-semibold">{u.nom}</span>
                  <span className="block text-sm text-muted-foreground">
                    {PROFILS[u.profil]}, {mediatheques.find((m) => m.id === u.mediathequePrefereeId)?.nom}
                  </span>
                </span>
                <ChevronRightIcon className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
