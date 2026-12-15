using Reservations.Domain;

namespace Reservations.Application;

/// <summary>
/// Cas d'usage commun à tous les points d'entrée (slides 19 et 20) :
/// lire, faire décider le Domain, n'écrire qu'en cas d'accord.
/// </summary>
public sealed class ReserverLivre(ICatalogue catalogue, IAnnuaireUsagers usagers, IDepotReservations depot)
{
    public ResultatReservation Executer(DemandeReservation demande)
    {
        if (usagers.Trouver(demande.UsagerId) is not { } usager) return Refus(MotifRefusReservation.UsagerInconnu);
        if (catalogue.TrouverLivre(demande.LivreId) is null) return Refus(MotifRefusReservation.LivreInconnu);
        var retrait = demande.MediathequeRetraitId ?? usager.MediathequePrefereeId;
        if (catalogue.TrouverMediatheque(retrait) is null)
            return Refus(MotifRefusReservation.MediathequeInconnue);

        var resultat = Reservation.Demander(
            usager.Id,
            usager.Profil,
            depot.ListerPourUsager(usager.Id),
            demande.LivreId,
            retrait);

        if (!resultat.Acceptee) return Refus(resultat.Motif!.Value);

        depot.Enregistrer(resultat.Reservation!);
        return new ResultatReservation(true, resultat.Reservation!.Id, null);
    }

    private static ResultatReservation Refus(MotifRefusReservation motif) => new(false, null, motif);
}
