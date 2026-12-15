import { Link, NavLink } from "react-router"
import { MenuUsager } from "@/components/MenuUsager"
import { PastilleMediatheque } from "@/components/PastilleMediatheque"
import { Button } from "@/components/ui/button"
import { compter } from "@/lib/libelles"
import { cn } from "@/lib/utils"
import { usePortail } from "@/portail/contexte"

const lien = ({ isActive }: { isActive: boolean }) =>
  cn(
    "relative inline-flex h-16 items-center gap-2 text-[0.95rem] text-muted-foreground transition-colors hover:text-foreground",
    "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform",
    isActive && "text-foreground after:scale-x-100",
  )

/** L'en-tête commune du portail : le réseau, la navigation, et l'usager s'il est connecté. */
export function EnTete() {
  const { usagers, usager, mediatheques, reservations, seDeconnecter, exigerConnexion, choisirMediatheque } =
    usePortail()
  const actives = reservations?.actives

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-8 sm:px-8">
        <Link to="/" aria-label="Réseau des médiathèques, accueil" className="flex shrink-0 items-center gap-2.5">
          <Logo />
          <span className="hidden font-heading text-lg leading-none font-semibold lg:block">Réseau des médiathèques</span>
        </Link>

        <nav aria-label="Navigation principale" className="flex gap-3 whitespace-nowrap sm:gap-6">
          <NavLink to="/catalogue" className={lien}>
            Catalogue
          </NavLink>
          <NavLink
            to="/mon-espace"
            className={lien}
            aria-label={actives === undefined ? "Mes réservations" : `Mes réservations, ${compter(actives, "active")}`}
          >
            <span className="sm:hidden">Réservations</span>
            <span className="hidden sm:inline">Mes réservations</span>
            {actives !== undefined && (
              <span
                key={actives}
                className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums motion-safe:animate-in motion-safe:zoom-in-50"
              >
                {actives}
              </span>
            )}
          </NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {usager ? (
            <>
              <PastilleMediatheque
                mediatheques={mediatheques}
                valeur={usager.mediathequePrefereeId}
                onChange={choisirMediatheque}
              />
              <MenuUsager usager={usager} onSeDeconnecter={seDeconnecter} />
            </>
          ) : (
            usagers && (
              <Button onClick={() => exigerConnexion()} className="h-9 rounded-full px-4">
                Se connecter
              </Button>
            )
          )}
        </div>
      </div>
    </header>
  )
}

/** Le signe du réseau : un livre ouvert. Le même que l'icône de l'onglet. */
function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
      <rect width="32" height="32" rx="5" className="fill-primary" />
      <path
        d="M8 9.5c3-1 5.5-.6 8 1v13c-2.5-1.6-5-2-8-1zM24 9.5c-3-1-5.5-.6-8 1v13c2.5-1.6 5-2 8-1z"
        fill="none"
        className="stroke-primary-foreground"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}
