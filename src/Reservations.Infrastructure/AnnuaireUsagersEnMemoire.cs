using Reservations.Application;
using Reservations.Domain;

namespace Reservations.Infrastructure;

public sealed class AnnuaireUsagersEnMemoire(IEnumerable<Usager> usagers) : IAnnuaireUsagers
{
    private readonly List<Usager> _usagers = [.. usagers];

    public IReadOnlyList<Usager> Lister() => _usagers;

    public Usager? Trouver(string id) => _usagers.Find(u => u.Id == id);
}
