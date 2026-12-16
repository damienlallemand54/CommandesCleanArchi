import { Link } from "react-router"

/** Une adresse que le portail ne connaît pas : on le dit, et on propose où aller. */
export function PageIntrouvable() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <title>Page introuvable</title>
      <h1 className="text-4xl font-medium tracking-[-0.02em] sm:text-5xl">Cette page n'existe pas</h1>
      <p className="mt-4 max-w-xl text-muted-foreground">
        L'adresse est peut-être mal saisie, ou la page a été déplacée.
      </p>
      <p className="mt-8 flex flex-wrap gap-6">
        <Link to="/catalogue" className="font-semibold text-primary underline underline-offset-4">
          Parcourir le catalogue
        </Link>
        <Link to="/" className="font-semibold text-primary underline underline-offset-4">
          Revenir à l'accueil
        </Link>
      </p>
    </div>
  )
}
