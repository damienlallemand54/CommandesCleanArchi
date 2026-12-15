import { Outlet } from "react-router"
import { EnTete } from "@/components/EnTete"
import { SERVICE_INDISPONIBLE } from "@/lib/libelles"
import { usePortail } from "@/portail/contexte"

/** Le cadre de toutes les pages : l'en-tête, la page, le pied. */
export function Gabarit() {
  const { indisponible, mediatheques } = usePortail()

  return (
    <div className="flex min-h-svh flex-col">
      <EnTete />
      <main className="flex-1">
        {indisponible ? (
          <p className="mx-auto max-w-6xl px-5 py-16 text-destructive sm:px-8">{SERVICE_INDISPONIBLE}</p>
        ) : (
          <Outlet />
        )}
      </main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-5 py-6 text-sm text-muted-foreground sm:px-8">
          <span className="font-heading font-semibold text-foreground">Réseau des médiathèques</span>
          {mediatheques.length > 0 && <span>{mediatheques.length} médiathèques, un seul catalogue</span>}
        </div>
      </footer>
    </div>
  )
}
