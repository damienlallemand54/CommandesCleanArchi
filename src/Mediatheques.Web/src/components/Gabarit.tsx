import { Outlet } from "react-router"
import { EnTete } from "@/components/EnTete"
import { PiedDePage } from "@/components/PiedDePage"
import { SERVICE_INDISPONIBLE } from "@/lib/libelles"
import { usePortail } from "@/portail/contexte"

/** Le cadre de toutes les pages : l'en-tête, la page, le pied. */
export function Gabarit() {
  const { indisponible } = usePortail()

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
      <PiedDePage />
    </div>
  )
}
