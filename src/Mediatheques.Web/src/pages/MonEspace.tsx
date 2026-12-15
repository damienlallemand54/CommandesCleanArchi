import { useId, type ReactNode } from "react"
import { Link } from "react-router"
import { JaugeQuota } from "@/components/JaugeQuota"
import { LigneReservation } from "@/components/LigneReservation"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PROFILS } from "@/lib/libelles"
import { usePortail } from "@/portail/contexte"

/** L'espace de l'usager : ses réservations en cours et son historique. Sa médiathèque se choisit dans l'en-tête. */
export function MonEspace() {
  const { usager, usagers, mediatheques, reservations, annuler, exigerConnexion } = usePortail()

  if (!usager) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <title>Mon espace</title>
        <h1 className="text-4xl font-medium tracking-[-0.02em] sm:text-5xl">Mon espace</h1>
        {usagers && (
          <div className="mt-10 max-w-xl border-t pt-8">
            <p className="font-heading text-2xl">Connectez-vous pour voir vos réservations</p>
            <p className="mt-3 text-muted-foreground">
              Vous retrouverez ici vos réservations en cours et passées.
            </p>
            <Button onClick={() => exigerConnexion()} className="mt-6 h-10 rounded-full px-5">
              Se connecter
            </Button>
          </div>
        )}
      </div>
    )
  }

  const enCours = reservations?.reservations.filter((r) => r.statut === "Active") ?? []
  const historique = reservations?.reservations.filter((r) => r.statut !== "Active") ?? []
  const maMediatheque = mediatheques.find((m) => m.id === usager.mediathequePrefereeId)?.nom

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <title>Mon espace</title>
      <h1 className="text-4xl font-medium tracking-[-0.02em] sm:text-5xl">Mon espace</h1>
      <p className="mt-3 text-muted-foreground">
        {usager.nom}, {PROFILS[usager.profil]}
        {maMediatheque && `, vos livres vous attendent à la ${maMediatheque}`}
      </p>

      <div className="mt-12 grid max-w-3xl gap-14">
        {reservations ? (
          <>
            <Rubrique titre="En cours">
              <JaugeQuota actives={reservations.actives} plafond={reservations.plafond} className="mt-5 max-w-sm" />
              {enCours.length ? (
                <ul className="mt-4 divide-y border-y">
                  {enCours.map((r) => (
                    <LigneReservation key={r.numero} reservation={r} onAnnuler={annuler} />
                  ))}
                </ul>
              ) : (
                <p className="mt-6 text-muted-foreground">
                  Aucune réservation en cours.{" "}
                  <Link to="/catalogue" className="font-semibold text-primary underline underline-offset-4">
                    Trouver un livre
                  </Link>
                </p>
              )}
            </Rubrique>

            {historique.length > 0 && (
              <Rubrique titre="Historique">
                <ul className="mt-4 divide-y border-y">
                  {historique.map((r) => (
                    <LigneReservation key={r.numero} reservation={r} onAnnuler={annuler} />
                  ))}
                </ul>
              </Rubrique>
            )}
          </>
        ) : (
          <Skeleton className="h-64" />
        )}
      </div>
    </div>
  )
}

function Rubrique({ titre, children }: { titre: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-2xl font-medium tracking-[-0.01em]">
        {titre}
      </h2>
      {children}
    </section>
  )
}
