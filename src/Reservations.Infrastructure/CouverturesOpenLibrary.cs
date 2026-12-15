using Reservations.Application;
using Reservations.Domain;

namespace Reservations.Infrastructure;

/// <summary>
/// Adaptateur des couvertures : les images d'Open Library (Internet Archive), désignées par leur identifiant de couverture.
/// L'adresse par identifiant n'est pas limitée en nombre d'appels, contrairement à l'adresse par ISBN.
/// </summary>
public sealed class CouverturesOpenLibrary(IReadOnlyDictionary<string, long> identifiantParIsbn) : ICouvertures
{
    public string? Adresse(Livre livre) =>
        identifiantParIsbn.TryGetValue(livre.Isbn, out var identifiant)
            ? $"https://covers.openlibrary.org/b/id/{identifiant}-M.jpg"
            : null;
}
