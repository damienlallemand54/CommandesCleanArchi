import type { ReactNode } from "react"
import { Link } from "react-router"
import { Logo } from "@/components/Logo"
import { cn } from "@/lib/utils"

/** L'année affichée en bas de page, lue une fois au chargement du portail. */
const ANNEE = new Date().getFullYear()

/**
 * Le pied de page : les pages du portail et le crédit des couvertures.
 * Rien d'inventé : ni adresses, ni horaires, ni mentions légales que le réseau n'a pas fournies.
 */
export function PiedDePage() {
  return (
    <footer className="border-t bg-papier-fonce">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 sm:grid-cols-2">
        <Colonne titre="Le portail">
          <li><LienPied to="/">Accueil</LienPied></li>
          <li><LienPied to="/catalogue">Catalogue</LienPied></li>
          <li><LienPied to="/mon-espace">Mes réservations</LienPied></li>
        </Colonne>

        <Colonne titre="À propos">
          <li>
            Couvertures :{" "}
            <a href="https://openlibrary.org" className="underline decoration-border underline-offset-4 hover:decoration-primary">
              Open Library
            </a>
          </li>
        </Colonne>
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-5 text-sm text-muted-foreground sm:px-8">
          <Logo className="size-6" />
          <span className="font-heading font-semibold text-foreground">Réseau des médiathèques</span>
          <span className="ml-auto tabular-nums">{ANNEE}</span>
        </div>
      </div>
    </footer>
  )
}

function Colonne({ titre, className, children }: { titre: string; className?: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="font-heading text-base font-semibold">{titre}</h2>
      <ul className={cn("mt-4 grid gap-2.5 text-sm text-muted-foreground", className)}>{children}</ul>
    </div>
  )
}

function LienPied({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="transition-colors hover:text-foreground">
      {children}
    </Link>
  )
}
