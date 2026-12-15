import type { ReactNode } from "react"
import { Link } from "react-router"
import { Logo } from "@/components/Logo"

/** L'année affichée en bas de page, lue une fois au chargement du portail. */
const ANNEE = new Date().getFullYear()

/**
 * Le pied de page, sur une seule bande : le réseau, les pages du portail, le crédit des couvertures, l'année.
 * Rien d'inventé : ni adresses, ni horaires, ni mentions légales que le réseau n'a pas fournies.
 */
export function PiedDePage() {
  return (
    <footer className="border-t bg-papier-fonce">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-10 gap-y-3 px-5 py-5 text-sm text-muted-foreground sm:px-8">
        <span className="flex items-center gap-2.5">
          <Logo className="size-6" />
          <span className="font-heading font-semibold text-foreground">Réseau des médiathèques</span>
        </span>
        <nav aria-label="Pages du portail" className="flex gap-6">
          <LienPied to="/">Accueil</LienPied>
          <LienPied to="/catalogue">Catalogue</LienPied>
          <LienPied to="/mon-espace">Mes réservations</LienPied>
        </nav>
        <span className="flex gap-6 sm:ml-auto">
          <span>
            Couvertures :{" "}
            <a href="https://openlibrary.org" className="underline decoration-border underline-offset-4 hover:decoration-primary">
              Open Library
            </a>
          </span>
          <span className="tabular-nums">{ANNEE}</span>
        </span>
      </div>
    </footer>
  )
}

function LienPied({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="transition-colors hover:text-foreground">
      {children}
    </Link>
  )
}
