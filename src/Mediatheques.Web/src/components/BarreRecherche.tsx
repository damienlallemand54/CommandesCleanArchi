import { useState, type FormEvent } from "react"
import { SearchIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface BarreRechercheProps {
  onRechercher: (texte: string) => void
}

export function BarreRecherche({ onRechercher }: BarreRechercheProps) {
  const [texte, setTexte] = useState("")

  const envoyer = (evenement: FormEvent) => {
    evenement.preventDefault()
    onRechercher(texte.trim())
  }

  return (
    <form role="search" onSubmit={envoyer} className="flex flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          placeholder="Titre ou auteur"
          aria-label="Titre ou auteur"
          className="h-12 bg-card pl-10 text-base"
        />
      </div>
      <Button type="submit" size="lg" className="h-12 px-6 text-base">
        Rechercher
      </Button>
    </form>
  )
}
