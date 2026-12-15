import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface JaugeQuotaProps {
  actives: number
  plafond: number
}

/** Réservations actives sur le plafond du profil (slides 3 et 11). Le plafond vient du serveur. */
export function JaugeQuota({ actives, plafond }: JaugeQuotaProps) {
  const plein = actives >= plafond
  return (
    <div className="grid gap-2">
      <p className="text-sm text-muted-foreground">
        <strong className="text-base text-foreground">
          {actives} sur {plafond}
        </strong>{" "}
        réservations actives
      </p>
      <Progress
        value={Math.min(100, (actives / plafond) * 100)}
        aria-label={`${actives} réservations actives sur ${plafond}`}
        className={cn("h-2 bg-secondary", plein && "*:data-[slot=progress-indicator]:bg-destructive")}
      />
    </div>
  )
}
