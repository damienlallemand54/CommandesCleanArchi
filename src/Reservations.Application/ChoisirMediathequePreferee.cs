using Reservations.Domain;

namespace Reservations.Application;

public sealed class ChoisirMediathequePreferee(ICatalogue catalogue, IAnnuaireUsagers usagers)
{
    /// <summary>Renvoie null si l'usager est inconnu.</summary>
    public ResultatChoixMediatheque? Executer(string usagerId, string mediathequeId)
    {
        if (usagers.Trouver(usagerId) is not { } usager) return null;
        if (catalogue.TrouverMediatheque(mediathequeId) is null)
            return new ResultatChoixMediatheque(false, MotifRefusReservation.MediathequeInconnue);

        usagers.Enregistrer(usager with { MediathequePrefereeId = mediathequeId });
        return new ResultatChoixMediatheque(true, null);
    }
}
