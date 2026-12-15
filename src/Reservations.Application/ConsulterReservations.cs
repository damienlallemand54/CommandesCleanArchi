using System.Linq;
using Reservations.Domain;

namespace Reservations.Application;

public sealed class ConsulterReservations(
    ICatalogue catalogue, IAnnuaireUsagers usagers, IDepotReservations depot, ICouvertures couvertures)
{
    /// <summary>Renvoie null si l'usager est inconnu.</summary>
    public ReservationsUsagerDto? Executer(string usagerId)
    {
        if (usagers.Trouver(usagerId) is not { } usager) return null;

        var reservations = depot.ListerPourUsager(usager.Id);

        return new ReservationsUsagerDto(
            reservations.Count(r => r.EstActive),
            LimiteReservations.Plafond(usager.Profil),
            reservations
                .OrderByDescending(r => r.EstActive)
                .Select(r => new ReservationDto(
                    r.Id,
                    catalogue.TrouverLivre(r.LivreId) is { } l
                        ? new LivreResumeDto(l.Titre, l.Auteur, couvertures.Adresse(l))
                        : new LivreResumeDto(r.LivreId, "", null),
                    Conversions.Mediatheque(catalogue, r.MediathequeRetraitId),
                    r.Statut))
                .ToList());
    }
}
