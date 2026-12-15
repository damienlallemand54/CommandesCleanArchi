import { cn } from "@/lib/utils"

interface JaugeQuotaProps {
  actives: number
  plafond: number
  /** false quand le texte autour dit déjà où en est l'usager : la jauge reste lue par les lecteurs d'écran. */
  legende?: boolean
  className?: string
}

/**
 * Réservations actives sur le plafond du profil (slides 3 et 11), une case par réservation possible.
 * Le plafond vient du serveur : la page ne fait que l'afficher.
 */
export function JaugeQuota({ actives, plafond, legende = true, className }: JaugeQuotaProps) {
  const plein = actives >= plafond
  return (
    <div className={cn("grid gap-2", className)}>
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={plafond}
        aria-valuenow={actives}
        aria-label={`${actives} réservations actives sur ${plafond}`}
        data-plein={plein || undefined}
        className="flex gap-1"
      >
        {Array.from({ length: plafond }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-2 flex-1 rounded-[1px] transition-colors duration-500",
              i < actives ? (plein ? "bg-destructive" : "bg-primary") : "bg-foreground/10",
            )}
          />
        ))}
      </div>
      {(legende || plein) && (
        <p className="flex justify-between text-sm text-muted-foreground">
          {legende && (
            <span>
              <strong className="font-semibold text-foreground tabular-nums">{actives}</strong> sur {plafond} réservations
            </span>
          )}
          {plein && <span className="font-semibold text-destructive">Plafond atteint</span>}
        </p>
      )}
    </div>
  )
}
