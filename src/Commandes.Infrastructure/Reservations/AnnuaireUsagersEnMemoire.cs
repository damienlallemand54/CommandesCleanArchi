using Commandes.Application.Reservations;
using Commandes.Domain.Reservations;

namespace Commandes.Infrastructure.Reservations;

public sealed class AnnuaireUsagersEnMemoire(IEnumerable<Usager> usagers) : IAnnuaireUsagers
{
    private readonly List<Usager> _usagers = [.. usagers];

    public IReadOnlyList<Usager> Lister() => _usagers;

    public Usager? Trouver(string id) => _usagers.Find(u => u.Id == id);
}
