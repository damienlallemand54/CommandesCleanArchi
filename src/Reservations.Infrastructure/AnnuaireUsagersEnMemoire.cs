using Reservations.Application;
using Reservations.Domain;

namespace Reservations.Infrastructure;

public sealed class AnnuaireUsagersEnMemoire(IEnumerable<Usager> usagers) : IAnnuaireUsagers
{
    private readonly List<Usager> _usagers = [.. usagers];

    public IReadOnlyList<Usager> Lister() => _usagers.ToList();

    public Usager? Trouver(string id) => _usagers.Find(u => u.Id == id);

    public void Enregistrer(Usager usager)
    {
        var index = _usagers.FindIndex(u => u.Id == usager.Id);
        if (index >= 0) _usagers[index] = usager;
        else _usagers.Add(usager);
    }
}
