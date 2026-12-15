import { useId } from "react"
import type { Mediatheque } from "@/api/types"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

interface ChampMediathequeProps {
  label: string
  mediatheques: Mediatheque[]
  valeur: string | undefined
  onChange: (mediathequeId: string) => void
  className?: string
}

/** Choix d'une médiathèque du réseau : médiathèque préférée, lieu de retrait… */
export function ChampMediatheque({ label, mediatheques, valeur, onChange, className }: ChampMediathequeProps) {
  const id = useId()
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label htmlFor={id} className="text-xs font-normal text-muted-foreground">
        {label}
      </Label>
      <Select value={valeur} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full bg-card">
          <SelectValue placeholder="Choisir une médiathèque" />
        </SelectTrigger>
        <SelectContent>
          {mediatheques.map((m) => (
            <SelectItem key={m.id} value={m.id}>
              {m.nom}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
