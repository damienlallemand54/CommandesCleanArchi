using System.Collections.Generic;
using System.Linq;

namespace Reservations.Application;

public sealed class ListerUsagers(IAnnuaireUsagers usagers)
{
    public IReadOnlyList<UsagerDto> Executer() =>
        usagers.Lister().Select(u => new UsagerDto(u.Id, u.Nom, u.Profil, u.MediathequePrefereeId)).ToList();
}

public sealed class ListerMediatheques(ICatalogue catalogue)
{
    public IReadOnlyList<MediathequeDto> Executer() =>
        catalogue.Mediatheques().Select(m => new MediathequeDto(m.Id, m.Nom)).ToList();
}

public sealed class RechercherLivres(ICatalogue catalogue, ICouvertures couvertures)
{
    public IReadOnlyList<LivreDto> Executer(string texte) =>
        catalogue.Rechercher(texte ?? "")
            .Select(l => new LivreDto(
                l.Id, l.Titre, l.Auteur, l.Isbn, couvertures.Adresse(l), Conversions.Mediatheque(catalogue, l.MediathequeId)))
            .ToList();
}

internal static class Conversions
{
    public static MediathequeDto Mediatheque(ICatalogue catalogue, string id) =>
        catalogue.TrouverMediatheque(id) is { } m ? new MediathequeDto(m.Id, m.Nom) : new MediathequeDto(id, id);
}
