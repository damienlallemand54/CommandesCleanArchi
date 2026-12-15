import { BookMarkedIcon, LogOutIcon } from "lucide-react"
import { useNavigate } from "react-router"
import type { Usager } from "@/api/types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PROFILS } from "@/lib/libelles"

interface MenuUsagerProps {
  usager: Usager
  onSeDeconnecter: () => void
}

/** L'usager connecté : son initiale, et un menu vers son espace ou la déconnexion. */
export function MenuUsager({ usager, onSeDeconnecter }: MenuUsagerProps) {
  const naviguer = useNavigate()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${usager.nom}, ${PROFILS[usager.profil]}`}
        className="grid size-9 place-items-center rounded-full bg-primary font-heading font-semibold text-primary-foreground outline-none transition-shadow hover:ring-4 hover:ring-primary/15 focus-visible:ring-4 focus-visible:ring-ring/30"
      >
        {usager.nom.at(0)}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56 rounded-md">
        <DropdownMenuLabel className="py-2">
          <span className="block font-heading text-base font-semibold text-foreground">{usager.nom}</span>
          <span className="block text-xs font-normal text-muted-foreground">{PROFILS[usager.profil]}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => naviguer("/mon-espace")}>
          <BookMarkedIcon />
          Mes réservations
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onSeDeconnecter}>
          <LogOutIcon />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
