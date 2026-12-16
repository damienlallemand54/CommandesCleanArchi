import { Route, Routes } from "react-router"
import { Gabarit } from "@/components/Gabarit"
import { Toaster } from "@/components/ui/sonner"
import { Accueil } from "@/pages/Accueil"
import { Catalogue } from "@/pages/Catalogue"
import { MonEspace } from "@/pages/MonEspace"
import { PageIntrouvable } from "@/pages/PageIntrouvable"
import { FournisseurPortail } from "@/portail/FournisseurPortail"

/** Le portail de Léa (slide 3) : l'accueil, le catalogue, son espace. Le routeur est fourni par main.tsx (ou par les tests). */
export default function App() {
  return (
    <FournisseurPortail>
      <Routes>
        <Route element={<Gabarit />}>
          <Route index element={<Accueil />} />
          <Route path="catalogue" element={<Catalogue />} />
          <Route path="mon-espace" element={<MonEspace />} />
          <Route path="*" element={<PageIntrouvable />} />
        </Route>
      </Routes>
      <Toaster position="bottom-right" richColors={false} />
    </FournisseurPortail>
  )
}
