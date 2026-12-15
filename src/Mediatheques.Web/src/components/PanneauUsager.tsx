import type { Mediatheque, Reservation, ReservationsUsager } from "@/api/types"
import { ChampMediatheque } from "@/components/ChampMediatheque"
import { JaugeQuota } from "@/components/JaugeQuota"
import { LigneReservation } from "@/components/LigneReservation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

interface PanneauUsagerProps {
  mediatheques: Mediatheque[]
  mediathequePrefereeId: string | undefined
  onChoisirMediatheque: (mediathequeId: string) => void
  reservations: ReservationsUsager | undefined
  onAnnuler: (reservation: Reservation) => void
}

/** Espace personnel : médiathèque préférée, quota et réservations. */
export function PanneauUsager(props: PanneauUsagerProps) {
  const { reservations } = props
  return (
    <Card className="gap-0 shadow-none lg:sticky lg:top-6">
      <CardContent className="grid gap-5">
        <ChampMediatheque
          label="Ma médiathèque"
          mediatheques={props.mediatheques}
          valeur={props.mediathequePrefereeId}
          onChange={props.onChoisirMediatheque}
        />
        <Separator />
      </CardContent>
      <CardHeader className="pt-5">
        <CardTitle className="font-heading text-xl">Mes réservations</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2">
        {reservations ? (
          <>
            <JaugeQuota actives={reservations.actives} plafond={reservations.plafond} />
            {reservations.reservations.length ? (
              <ul className="mt-1 divide-y">
                {reservations.reservations.map((r) => (
                  <LigneReservation key={r.numero} reservation={r} onAnnuler={props.onAnnuler} />
                ))}
              </ul>
            ) : (
              <p className="py-3 text-sm text-muted-foreground">Aucune réservation pour le moment</p>
            )}
          </>
        ) : (
          <Skeleton className="h-40" />
        )}
      </CardContent>
    </Card>
  )
}
