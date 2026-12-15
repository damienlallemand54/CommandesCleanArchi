import { useEffect, useRef, type FormEvent } from "react"
import { SearchIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface ChampRechercheProps {
  valeur: string
  onChange: (texte: string) => void
  /** Entrée : lancer la recherche tout de suite. */
  onValider?: (texte: string) => void
  /** « grand » sur l'accueil, où la recherche est le point de départ. */
  taille?: "normal" | "grand"
  className?: string
}

/** Le champ de recherche du catalogue. La touche / y amène le curseur depuis n'importe où dans la page. */
export function ChampRecherche({ valeur, onChange, onValider, taille = "normal", className }: ChampRechercheProps) {
  const champ = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const raccourci = (evenement: KeyboardEvent) => {
      const cible = evenement.target as HTMLElement
      const enSaisie = cible.closest("input, textarea, select, [contenteditable=true]")
      if (evenement.key !== "/" || enSaisie || evenement.ctrlKey || evenement.metaKey || evenement.altKey) return
      evenement.preventDefault()
      champ.current?.focus()
    }
    window.addEventListener("keydown", raccourci)
    return () => window.removeEventListener("keydown", raccourci)
  }, [])

  const valider = (evenement: FormEvent) => {
    evenement.preventDefault()
    onValider?.(valeur.trim())
  }

  const effacer = () => {
    onChange("")
    champ.current?.focus()
  }

  const grand = taille === "grand"
  return (
    <form role="search" onSubmit={valider} className={cn("group/recherche relative", className)}>
      <SearchIcon
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within/recherche:text-primary",
          grand ? "left-5 size-5" : "left-4 size-4",
        )}
      />
      <input
        ref={champ}
        type="search"
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Un titre, un auteur"
        aria-label="Titre ou auteur"
        autoComplete="off"
        spellCheck={false}
        className={cn(
          "w-full rounded-md border border-input bg-card text-foreground shadow-[0_1px_0_rgb(0_0_0/0.04)] transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/80",
          "focus:border-primary focus:ring-4 focus:ring-primary/12 [&::-webkit-search-cancel-button]:appearance-none",
          grand ? "h-16 pr-14 pl-14 text-lg" : "h-12 pr-12 pl-11 text-base",
        )}
      />
      {valeur ? (
        <button
          type="button"
          onClick={effacer}
          aria-label="Effacer la recherche"
          className="absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <XIcon className="size-4" />
        </button>
      ) : (
        <kbd
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 rounded-[3px] border border-input bg-background px-1.5 font-sans text-xs text-muted-foreground sm:block"
        >
          /
        </kbd>
      )}
    </form>
  )
}
