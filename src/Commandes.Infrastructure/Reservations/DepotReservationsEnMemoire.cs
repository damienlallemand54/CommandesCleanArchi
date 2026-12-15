using Commandes.Application.Reservations;
using Commandes.Domain.Reservations;

namespace Commandes.Infrastructure.Reservations;

/// <summary>Adaptateur en mémoire du port IDepotReservations (slide 25).</summary>
public sealed class DepotReservationsEnMemoire : IDepotReservations
{
    private readonly List<Reservation> _reservations = [];

    public void Enregistrer(Reservation reservation)
    {
        var index = _reservations.FindIndex(r => r.Id == reservation.Id);
        if (index >= 0) _reservations[index] = reservation;
        else _reservations.Add(reservation);
    }

    public Reservation? Trouver(Guid id) => _reservations.Find(r => r.Id == id);

    public IReadOnlyList<Reservation> ListerPourUsager(string usagerId) =>
        _reservations.Where(r => r.UsagerId == usagerId).ToList();
}
