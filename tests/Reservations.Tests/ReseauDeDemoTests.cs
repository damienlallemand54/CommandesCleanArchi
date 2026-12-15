using Reservations.Domain;
using Reservations.Infrastructure;

namespace Reservations.Tests;

public class CouverturesOpenLibraryTests
{
    private static readonly Livre Etranger = new("etranger", "L'Étranger", "Albert Camus", "gare", "9782070360024");

    [Fact]
    public void L_adresse_designe_la_couverture_par_son_identifiant_Open_Library()
    {
        var couvertures = new CouverturesOpenLibrary(new Dictionary<string, long> { ["9782070360024"] = 15166217 });

        Assert.Equal("https://covers.openlibrary.org/b/id/15166217-M.jpg", couvertures.Adresse(Etranger));
    }

    [Fact]
    public void Un_livre_dont_la_couverture_n_est_pas_connue_n_a_pas_d_adresse()
    {
        Assert.Null(new CouverturesOpenLibrary(new Dictionary<string, long>()).Adresse(Etranger));
    }
}

/// <summary>Le réseau de démonstration doit rester cohérent : il sert de situation de départ à l'Api.</summary>
public class ReseauDeDemoTests
{
    [Fact]
    public void Chaque_livre_a_un_identifiant_et_un_isbn_qui_lui_sont_propres()
    {
        Assert.Equal(ReseauDeDemo.Livres.Count, ReseauDeDemo.Livres.Select(l => l.Id).Distinct().Count());
        Assert.Equal(ReseauDeDemo.Livres.Count, ReseauDeDemo.Livres.Select(l => l.Isbn).Distinct().Count());
    }

    [Fact]
    public void Chaque_isbn_est_un_isbn_13_valide()
    {
        Assert.All(ReseauDeDemo.Livres, l => Assert.True(EstUnIsbn13(l.Isbn), $"{l.Titre} : ISBN {l.Isbn} invalide"));
    }

    [Fact]
    public void Chaque_livre_est_en_rayon_dans_une_mediatheque_du_reseau()
    {
        var mediatheques = ReseauDeDemo.Mediatheques.Select(m => m.Id).ToHashSet();

        Assert.All(ReseauDeDemo.Livres, l => Assert.Contains(l.MediathequeId, mediatheques));
    }

    [Fact]
    public void Chaque_mediatheque_a_au_moins_quatre_livres_en_rayon()
    {
        Assert.All(ReseauDeDemo.Mediatheques, m =>
            Assert.True(ReseauDeDemo.Livres.Count(l => l.MediathequeId == m.Id) >= 4, $"{m.Nom} manque de livres"));
    }

    [Fact]
    public void Chaque_livre_a_une_couverture()
    {
        var couvertures = new CouverturesOpenLibrary(ReseauDeDemo.IdentifiantsDeCouverture);

        Assert.All(ReseauDeDemo.Livres, l => Assert.NotNull(couvertures.Adresse(l)));
    }

    [Fact]
    public void Les_reservations_de_depart_de_Lea_portent_sur_des_livres_du_catalogue()
    {
        var livres = ReseauDeDemo.Livres.Select(l => l.Id).ToHashSet();

        Assert.All(ReseauDeDemo.ReservationsInitialesDeLea, id => Assert.Contains(id, livres));
        Assert.Contains(ReseauDeDemo.ReservationAnnuleeDeLea, ReseauDeDemo.ReservationsInitialesDeLea);
    }

    /// <summary>ISBN-13 : 13 chiffres, préfixe 978 ou 979, clé de contrôle pondérée 1, 3, 1, 3…</summary>
    private static bool EstUnIsbn13(string isbn) =>
        isbn.Length == 13
        && isbn.All(char.IsAsciiDigit)
        && (isbn.StartsWith("978") || isbn.StartsWith("979"))
        && isbn.Select((c, i) => (c - '0') * (i % 2 == 0 ? 1 : 3)).Sum() % 10 == 0;
}
