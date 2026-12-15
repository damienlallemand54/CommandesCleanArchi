import type { Usager } from "@/api/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PROFILS } from "@/lib/libelles"

interface SelecteurUsagerProps {
  usagers: Usager[]
  usagerId: string | undefined
  onChange: (usagerId: string) => void
}

/** Choix de l'usager, en attendant l'authentification (séance du 18/01). */
export function SelecteurUsager({ usagers, usagerId, onChange }: SelecteurUsagerProps) {
  return (
    <Select value={usagerId} onValueChange={onChange}>
      <SelectTrigger
        aria-label="Choisir l'usager"
        className="h-10 gap-2.5 rounded-full border-border bg-card pr-3 pl-1.5 shadow-none data-[size=default]:h-10"
      >
        <span aria-hidden className="grid size-7 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          {usagers.find((u) => u.id === usagerId)?.nom.at(0)}
        </span>
        <span className="hidden sm:inline">
          <SelectValue placeholder="Choisir un usager" />
        </span>
      </SelectTrigger>
      <SelectContent align="end">
        {usagers.map((u) => (
          <SelectItem key={u.id} value={u.id}>
            {u.nom}, {PROFILS[u.profil]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
