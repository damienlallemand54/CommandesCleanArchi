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
    <div className="grid gap-1.5 sm:min-w-64">
      <span className="text-sm opacity-80">Vous êtes</span>
      <Select value={usagerId} onValueChange={onChange}>
        <SelectTrigger aria-label="Choisir l'usager" className="w-full border-transparent bg-card text-foreground">
          <SelectValue placeholder="Choisir un usager" />
        </SelectTrigger>
        <SelectContent>
          {usagers.map((u) => (
            <SelectItem key={u.id} value={u.id}>
              {u.nom}, {PROFILS[u.profil]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
