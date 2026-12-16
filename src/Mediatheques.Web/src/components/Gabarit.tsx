import { Outlet } from "react-router"
import { EnTete } from "@/components/EnTete"
import { PiedDePage } from "@/components/PiedDePage"
import { Button } from "@/components/ui/button"
import { SERVICE_INDISPONIBLE } from "@/lib/libelles"
import { usePortail } from "@/portail/contexte"

/** Le cadre de toutes les pages : l'en-tête, la page, le pied. */
export function Gabarit() {
  const { indisponible, reessayer } = usePortail()

  return (
    <div className="flex min-h-svh flex-col">
      <EnTete />
      <main className="flex-1">
        {indisponible ? (
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
            <p className="font-heading text-2xl">{SERVICE_INDISPONIBLE}</p>
            <Button onClick={reessayer} className="mt-6 h-10 rounded-full px-5">
              Réessayer
            </Button>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
      <PiedDePage />
    </div>
  )
}
