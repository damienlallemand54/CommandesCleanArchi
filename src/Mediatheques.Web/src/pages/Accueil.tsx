import { useState } from "react"
import { ArrowRightIcon } from "lucide-react"
import { Link, useNavigate } from "react-router"
import { api } from "@/api/client"
import type { Livre } from "@/api/types"
import { CarteLivre } from "@/components/CarteLivre"
import { ChampRecherche } from "@/components/ChampRecherche"
import { DosDeLivre } from "@/components/Couverture"
import { JaugeQuota } from "@/components/JaugeQuota"
import { Button } from "@/components/ui/button"
import { useChargement } from "@/hooks/useChargement"
import { compter } from "@/lib/libelles"
import { cn } from "@/lib/utils"
import { usePortail } from "@/portail/contexte"

/** Les formats des livres rangés sur l'étagère de l'accueil : des épaisseurs (en proportion de la planche) et des hauteurs qui varient, comme en vrai. */
const ETAGERE = [
  { largeur: 46, hauteur: "88%" },
  { largeur: 58, hauteur: "100%" },
  { largeur: 40, hauteur: "82%" },
  { largeur: 64, hauteur: "94%" },
  { largeur: 50, hauteur: "90%" },
  { largeur: 44, hauteur: "97%" },
  { largeur: 60, hauteur: "85%" },
  { largeur: 48, hauteur: "92%" },
  { largeur: 54, hauteur: "99%" },
]

/** Les auteurs les plus présents dans le réseau : des idées de recherche tirées du catalogue lui-même. */
function auteursFrequents(livres: Livre[], combien: number): string[] {
  const titresParAuteur = new Map<string, number>()
  for (const { auteur } of livres) titresParAuteur.set(auteur, (titresParAuteur.get(auteur) ?? 0) + 1)
  return [...titresParAuteur.entries()]
    .sort(([, a], [, b]) => b - a)
    .slice(0, combien)
    .map(([auteur]) => auteur)
}

/** Ce que l'accueil met en avant : une rangée de livres. */
const TAILLE_SELECTION = 6

/** Sans médiathèque à privilégier : un livre de chaque médiathèque, pour montrer tout le réseau. */
function unParMediatheque(livres: Livre[]): Livre[] {
  const vues = new Set<string>()
  return livres.filter((l) => !vues.has(l.mediatheque.id) && vues.add(l.mediatheque.id))
}

const versCatalogue = (recherche: string) =>
  recherche ? `/catalogue?q=${encodeURIComponent(recherche)}` : "/catalogue"

/** L'accueil du portail de Léa (slide 3) : chercher d'abord, le reste ensuite. */
export function Accueil() {
  const { usager, mediatheques, reservations, ouvrirReservation, exigerConnexion } = usePortail()
  const catalogue = useChargement(() => api.livres(""), "livres:")
  const livres = catalogue.donnees ?? []
  const maMediatheque = mediatheques.find((m) => m.id === usager?.mediathequePrefereeId)
  const selection = maMediatheque
    ? livres.filter((l) => l.mediatheque.id === maMediatheque.id).slice(0, TAILLE_SELECTION)
    : unParMediatheque(livres).slice(0, TAILLE_SELECTION)
  const [recherche, setRecherche] = useState("")
  const naviguer = useNavigate()

  return (
    <>
      <title>Réseau des médiathèques</title>
      <section className="border-b">
        <div className="mx-auto grid max-w-6xl items-end gap-12 px-5 pt-14 pb-0 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:pt-20">
          <div className="pb-14 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-700 lg:pb-20">
            <h1 className="text-[clamp(2.6rem,5.4vw,4.4rem)] leading-[1.02] font-medium tracking-[-0.025em]">
              Trouvez un livre, retirez-le où vous voulez
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              {livres.length > 0 && <>{compter(livres.length, "titre")} en rayon dans le réseau. </>}
              Réservez en ligne, et choisissez la médiathèque où vous passerez le prendre.
            </p>

            <ChampRecherche
              taille="grand"
              valeur={recherche}
              onChange={setRecherche}
              onValider={(texte) => naviguer(versCatalogue(texte))}
              className="mt-9 max-w-xl"
            />
            {livres.length > 0 && (
              <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                Essayez
                {auteursFrequents(livres, 3).map((auteur) => (
                  <Link
                    key={auteur}
                    to={versCatalogue(auteur)}
                    className="font-semibold text-foreground underline decoration-border decoration-2 underline-offset-4 transition-colors hover:decoration-primary"
                  >
                    {auteur}
                  </Link>
                ))}
              </p>
            )}
          </div>

          <Etagere livres={livres.slice(0, ETAGERE.length)} />
        </div>
      </section>

      {usager && reservations ? (
        <section aria-label="Où vous en êtes" className="bg-papier-fonce">
          <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-7 sm:px-8 md:flex-row md:items-center md:gap-10">
            <p className="font-heading text-xl leading-snug md:flex-1">
              {reservations.actives === 0
                ? `${usager.nom}, vous n'avez aucune réservation en cours`
                : `${usager.nom}, vous avez ${compter(reservations.actives, "réservation active", "réservations actives")} sur ${reservations.plafond}`}
            </p>
            <JaugeQuota actives={reservations.actives} plafond={reservations.plafond} legende={false} className="md:w-64" />
            <Link to="/mon-espace" className="group inline-flex items-center gap-2 font-semibold text-primary">
              Voir mes réservations
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </section>
      ) : (
        !usager && (
          <section aria-label="Votre compte" className="bg-papier-fonce">
            <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-7 sm:px-8 md:flex-row md:items-center md:justify-between">
              <p className="font-heading text-xl leading-snug">
                Connectez-vous pour réserver, et retrouver vos livres dans la médiathèque de votre choix
              </p>
              <Button onClick={() => exigerConnexion()} className="h-10 shrink-0 self-start rounded-full px-5 md:self-auto">
                Se connecter
              </Button>
            </div>
          </section>
        )
      )}

      <section aria-labelledby="titre-rayons" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="titre-rayons" className="text-3xl font-medium tracking-[-0.015em]">
            {maMediatheque ? `En rayon à la ${maMediatheque.nom}` : "À découvrir dans le réseau"}
          </h2>
          <Link to="/catalogue" className="group hidden shrink-0 items-center gap-2 text-sm font-semibold text-primary sm:inline-flex">
            Tout le catalogue
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
          {selection.map((livre, i) => (
            <CarteLivre
              key={livre.id}
              livre={livre}
              onReserver={ouvrirReservation}
              className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:fill-mode-both"
              style={{ animationDelay: `${i * 50}ms` }}
            />
          ))}
        </div>
        <Link to="/catalogue" className="group mt-10 inline-flex items-center gap-2 text-sm font-semibold text-primary sm:hidden">
          Tout le catalogue
          <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </section>

      <section aria-labelledby="titre-reseau" className="border-t">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <h2 id="titre-reseau" className="text-3xl font-medium tracking-[-0.015em]">
            Les médiathèques du réseau
          </h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Un livre en rayon dans une médiathèque peut être retiré dans n'importe quelle autre du réseau.
          </p>
          <ul className="mt-10 grid border-t border-l sm:grid-cols-2 lg:grid-cols-3">
            {mediatheques.map((mediatheque) => {
              const enRayon = livres.filter((l) => l.mediatheque.id === mediatheque.id).length
              const preferee = mediatheque.id === usager?.mediathequePrefereeId
              return (
                <li
                  key={mediatheque.id}
                  className={cn("border-r border-b p-6 transition-colors hover:bg-card", preferee && "bg-card")}
                >
                  <p className="font-heading text-lg font-semibold">{mediatheque.nom}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {catalogue.donnees ? `${compter(enRayon, "titre")} en rayon` : " "}
                  </p>
                  {preferee && (
                    <p className="mt-3 text-xs font-semibold tracking-[0.12em] text-primary uppercase">
                      Votre médiathèque
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </>
  )
}


/** Des livres rangés debout sur une planche : la vitrine de l'accueil. Décorative. */
function Etagere({ livres }: { livres: Livre[] }) {
  return (
    <div aria-hidden className="relative hidden h-[22rem] self-end lg:block">
      {/* Rognés au ras de la planche, et seulement en bas : les livres sortent de derrière elle, et se soulèvent librement au survol. */}
      <div className="absolute inset-x-5 bottom-3 top-0 flex items-end gap-[3px] [clip-path:inset(-4rem_-1rem_0_-1rem)]">
        {livres.map((livre, i) => (
          <DosDeLivre
            key={livre.id}
            titre={livre.titre}
            auteur={livre.auteur}
            className="transition-transform duration-300 ease-out hover:-translate-y-4 motion-reduce:transition-none motion-safe:animate-in motion-safe:slide-in-from-bottom-full motion-safe:fill-mode-both motion-safe:duration-700 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ flex: `${ETAGERE[i].largeur} 1 0`, minWidth: 0, height: ETAGERE[i].hauteur, animationDelay: `${i * 70}ms` }}
          />
        ))}
      </div>
      {/* La planche. */}
      <div className="absolute inset-x-0 bottom-0 h-3 rounded-t-[2px] bg-primary shadow-[0_8px_16px_-8px_rgb(0_0_0/0.4)]" />
    </div>
  )
}
