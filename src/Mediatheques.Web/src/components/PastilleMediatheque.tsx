import { MapPinIcon } from "lucide-react"
import type { Mediatheque } from "@/api/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface PastilleMediathequeProps {
  mediatheques: Mediatheque[]
  valeur: string | undefined
  onChange: (mediathequeId: string) => void
}

/**
 * La médiathèque de l'usager, toujours visible dans l'en-tête, comme le « mon magasin » d'une enseigne :
 * c'est là que ses livres l'attendent, sauf s'il choisit un autre lieu en réservant.
 */
export function PastilleMediatheque({ mediatheques, valeur, onChange }: PastilleMediathequeProps) {
  return (
    <Select value={valeur} onValueChange={onChange}>
      <SelectTrigger
        aria-label="Ma médiathèque"
        className="h-9 gap-2 rounded-full border-border bg-card px-2.5 text-sm shadow-none data-[size=default]:h-9 max-md:[&>svg:last-child]:hidden"
      >
        <MapPinIcon className="size-4 text-primary" />
        <span className="hidden max-w-52 truncate md:inline">
          <SelectValue placeholder="Ma médiathèque" />
        </span>
      </SelectTrigger>
      <SelectContent align="end" position="popper" className="rounded-md">
        {mediatheques.map((m) => (
          <SelectItem key={m.id} value={m.id}>
            {m.nom}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
