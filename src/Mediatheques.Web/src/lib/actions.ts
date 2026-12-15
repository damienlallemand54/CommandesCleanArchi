import { toast } from "sonner"
import type { Reponse } from "@/api/types"
import { SERVICE_INDISPONIBLE, texteRefus } from "@/lib/libelles"

/** Issue d'une action : acceptée, ou refusée avec le message à montrer à l'usager. */
export type Issue = { acceptee: true } | { acceptee: false; message: string }

interface Options {
  /** Plafond de l'usager, pour le message de quota atteint. */
  plafond?: number
  /** false : l'appelant affiche lui-même le refus, là où l'usager a agi. */
  refusEnNotification?: boolean
}

/**
 * Lance une action sur le serveur et informe l'usager du résultat.
 * Les succès et les pannes passent par une notification ; les refus aussi, sauf si l'appelant les affiche sur place.
 */
export async function executerAction(
  action: () => Promise<Reponse>,
  messageSucces: string,
  { plafond = 0, refusEnNotification = true }: Options = {},
): Promise<Issue> {
  try {
    const reponse = await action()
    if (reponse.acceptee) {
      toast.success(messageSucces)
      return { acceptee: true }
    }
    const message = texteRefus(reponse.motif, plafond)
    if (refusEnNotification) toast.error(message)
    return { acceptee: false, message }
  } catch {
    toast.error(SERVICE_INDISPONIBLE)
    return { acceptee: false, message: SERVICE_INDISPONIBLE }
  }
}
