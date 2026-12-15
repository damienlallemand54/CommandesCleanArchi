using System.Globalization;
using Commandes.Application.Reservations;
using Commandes.Domain.Reservations;

namespace Commandes.Infrastructure.Reservations;

/// <summary>Adaptateur du catalogue : liste fixe, recherche insensible à la casse et aux accents.</summary>
public sealed class CatalogueEnMemoire(IEnumerable<Livre> livres, IEnumerable<Mediatheque> mediatheques) : ICatalogue
{
    private readonly List<Livre> _livres = [.. livres];
    private readonly List<Mediatheque> _mediatheques = [.. mediatheques];

    public IReadOnlyList<Livre> Rechercher(string texte) =>
        string.IsNullOrWhiteSpace(texte)
            ? _livres
            : _livres.Where(l => Contient(l.Titre, texte) || Contient(l.Auteur, texte)).ToList();

    public Livre? TrouverLivre(string id) => _livres.Find(l => l.Id == id);

    public IReadOnlyList<Mediatheque> Mediatheques() => _mediatheques;

    public Mediatheque? TrouverMediatheque(string id) => _mediatheques.Find(m => m.Id == id);

    private static bool Contient(string source, string texte) =>
        CultureInfo.InvariantCulture.CompareInfo.IndexOf(
            source, texte.Trim(), CompareOptions.IgnoreCase | CompareOptions.IgnoreNonSpace) >= 0;
}
