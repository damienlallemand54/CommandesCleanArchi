using Commandes.Domain.Reservations;

namespace Commandes.Application.Reservations;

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
        if (catalogue.TrouverMediatheque(demande.MediathequeRetraitId) is null)
            return Refus(MotifRefusReservation.MediathequeInconnue);

        var resultat = Reservation.Demander(
            usager.Id,
            usager.Profil,
            depot.ListerPourUsager(usager.Id),
            demande.LivreId,
            demande.MediathequeRetraitId);

        if (!resultat.Acceptee) return Refus(resultat.Motif!.Value);

        depot.Enregistrer(resultat.Reservation!);
        return new ResultatReservation(true, resultat.Reservation!.Id, null);
    }

    private static ResultatReservation Refus(MotifRefusReservation motif) => new(false, null, motif);
}
