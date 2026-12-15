import { useId, type ReactNode } from "react"
import { Link } from "react-router"
import { ChampMediatheque } from "@/components/ChampMediatheque"
import { JaugeQuota } from "@/components/JaugeQuota"
import { LigneReservation } from "@/components/LigneReservation"
import { Skeleton } from "@/components/ui/skeleton"
import { PROFILS } from "@/lib/libelles"
import { usePortail } from "@/portail/contexte"

/** L'espace de l'usager : ses réservations en cours, son historique, sa médiathèque. */
export function MonEspace() {
  const { usager, mediatheques, reservations, annuler, choisirMediatheque } = usePortail()
  const enCours = reservations?.reservations.filter((r) => r.statut === "Active") ?? []
  const historique = reservations?.reservations.filter((r) => r.statut !== "Active") ?? []

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <h1 className="text-4xl font-medium tracking-[-0.02em] sm:text-5xl">Mon espace</h1>
      {usager && (
        <p className="mt-3 text-muted-foreground">
          {usager.nom}, {PROFILS[usager.profil]}
        </p>
      )}

      <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="grid content-start gap-14">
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

        <aside className="content-start lg:border-l lg:pl-10">
          <ChampMediatheque
            label="Ma médiathèque"
            mediatheques={mediatheques}
            valeur={usager?.mediathequePrefereeId}
            onChange={choisirMediatheque}
          />
          <p className="mt-3 text-sm text-muted-foreground">
            Vos livres vous y attendent, sauf si vous choisissez un autre lieu en réservant.
          </p>
        </aside>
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
