using System;

namespace Commandes.Application.Reservations;

public sealed class AnnulerReservation(IDepotReservations depot)
{
    /// <summary>Renvoie null si aucune réservation ne porte ce numéro.</summary>
    public ResultatAnnulationReservation? Executer(Guid numero)
    {
        if (depot.Trouver(numero) is not { } reservation) return null;

        var resultat = reservation.Annuler(); // le Domain décide
        if (resultat.Acceptee) depot.Enregistrer(reservation);

        return new ResultatAnnulationReservation(resultat.Acceptee, resultat.Motif);
    }
}
