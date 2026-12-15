import type { ReactNode } from "react"

interface EnTeteProps {
  surtitre: string
  titre: string
  /** Contenu aligné à droite : sélecteur d'usager, actions… */
  children?: ReactNode
}

/** Bandeau de page, commun au portail et au futur back office. */
export function EnTete({ surtitre, titre, children }: EnTeteProps) {
  return (
    <header className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <p className="text-sm opacity-80">{surtitre}</p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">{titre}</h1>
        </div>
        {children}
      </div>
    </header>
  )
}
