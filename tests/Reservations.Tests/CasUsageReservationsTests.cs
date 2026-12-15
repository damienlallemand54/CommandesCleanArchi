using Reservations.Application;
using Reservations.Domain;
using Reservations.Infrastructure;

namespace Reservations.Tests;

public class CasUsageReservationsTests
{
    private static readonly Mediatheque Tilleuls = new("m1", "Médiathèque des Tilleuls");
    private static readonly Mediatheque Gare = new("m2", "Médiathèque de la Gare");

    private static readonly Usager Lea = new("lea", "Léa", Profil.Etudiant, "m1");
    private static readonly Usager Sam = new("sam", "Sam", Profil.Enseignant, "m2");

    private static readonly Livre[] Livres =
    [
        new("L1", "L'Étranger", "Albert Camus", "m2", "9782070360024"),
        new("L2", "Les Misérables", "Victor Hugo", "m1", "9782070102648"),
        new("L3", "Notre-Dame de Paris", "Victor Hugo", "m2", "9791041415311"),
        new("L4", "Germinal", "Émile Zola", "m1", "9782253004226"),
        new("L5", "Candide", "Voltaire", "m2", "9798756217643"),
        new("L6", "Bel-Ami", "Guy de Maupassant", "m1", "9791041410736"),
        new("L7", "Thérèse Desqueyroux", "François Mauriac", "m2", "9782253004219"),
    ];

    private readonly CatalogueEnMemoire _catalogue = new(Livres, [Tilleuls, Gare]);
    private readonly AnnuaireUsagersEnMemoire _usagers = new([Lea, Sam]);
    private readonly DepotReservationsEnMemoire _depot = new();
    private readonly CouverturesFixes _couvertures = new(new() { ["9782070360024"] = "https://couvertures.test/etranger.jpg" });

    private ReserverLivre Reserver() => new(_catalogue, _usagers, _depot);
    private ConsulterReservations Consulter() => new(_catalogue, _usagers, _depot, _couvertures);
    private RechercherLivres Rechercher() => new(_catalogue, _couvertures);

    private ResultatReservation Reserver(string usager, string livre, string retrait = "m1") =>
        Reserver().Executer(new DemandeReservation(usager, livre, retrait));

    private ResultatChoixMediatheque? Choisir(string usager, string mediatheque) =>
        new ChoisirMediathequePreferee(_catalogue, _usagers).Executer(usager, mediatheque);

    // Médiathèque préférée

    [Fact]
    public void Sans_lieu_precise_le_retrait_se_fait_dans_la_mediatheque_preferee()
    {
        Reserver().Executer(new DemandeReservation("lea", "L1"));

        var reservation = Assert.Single(Consulter().Executer("lea")!.Reservations);
        Assert.Equal("Médiathèque des Tilleuls", reservation.Retrait.Nom);
    }

    [Fact]
    public void Le_lieu_de_retrait_peut_etre_change_pour_une_reservation()
    {
        Reserver().Executer(new DemandeReservation("lea", "L1", "m2"));

        Assert.Equal("Médiathèque de la Gare", Assert.Single(Consulter().Executer("lea")!.Reservations).Retrait.Nom);
    }

    [Fact]
    public void Choisir_sa_mediatheque_preferee_change_le_lieu_de_retrait_par_defaut()
    {
        var choix = Choisir("lea", "m2");
        Reserver().Executer(new DemandeReservation("lea", "L1"));

        Assert.True(choix!.Accepte);
        Assert.Equal("m2", new ListerUsagers(_usagers).Executer().Single(u => u.Id == "lea").MediathequePrefereeId);
        Assert.Equal("Médiathèque de la Gare", Assert.Single(Consulter().Executer("lea")!.Reservations).Retrait.Nom);
    }

    [Fact]
    public void Choisir_une_mediatheque_inconnue_est_refuse_et_la_preference_ne_change_pas()
    {
        var choix = Choisir("lea", "m99");

        Assert.False(choix!.Accepte);
        Assert.Equal(MotifRefusReservation.MediathequeInconnue, choix.Motif);
        Assert.Equal("m1", _usagers.Trouver("lea")!.MediathequePrefereeId);
    }

    [Fact]
    public void Choisir_pour_un_usager_inconnu_renvoie_absent()
    {
        Assert.Null(Choisir("inconnu", "m2"));
    }

    // Réserver

    [Fact]
    public void Une_reservation_acceptee_apparait_dans_les_reservations_de_l_usager()
    {
        var resultat = Reserver("lea", "L1", "m1");
        var vue = Consulter().Executer("lea")!;

        Assert.True(resultat.Acceptee);
        Assert.NotNull(resultat.Numero);
        var reservation = Assert.Single(vue.Reservations);
        Assert.Equal(resultat.Numero, reservation.Numero);
        Assert.Equal("L'Étranger", reservation.Livre.Titre);
        Assert.Equal("Médiathèque des Tilleuls", reservation.Retrait.Nom);
        Assert.Equal(StatutReservation.Active, reservation.Statut);
    }

    // Slides 3, 4 et 31 : Léa a 4 actives et 1 annulée, elle demande deux livres.
    [Fact]
    public void Lea_obtient_le_cinquieme_livre_puis_le_sixieme_est_refuse_sans_rien_enregistrer()
    {
        foreach (var livre in new[] { "L1", "L2", "L3", "L4", "L5" }) Reserver("lea", livre);
        Annuler(Consulter().Executer("lea")!.Reservations.First(r => r.Livre.Titre == "Candide").Numero);

        var premier = Reserver("lea", "L6");
        var second = Reserver("lea", "L7");
        var vue = Consulter().Executer("lea")!;

        Assert.True(premier.Acceptee);
        Assert.False(second.Acceptee);
        Assert.Equal(MotifRefusReservation.PlafondAtteint, second.Motif);
        Assert.Null(second.Numero);
        Assert.Equal(5, vue.Actives);
        Assert.Equal(6, vue.Reservations.Count);
    }

    [Fact]
    public void Sam_enseignant_peut_reserver_un_sixieme_livre()
    {
        foreach (var livre in new[] { "L1", "L2", "L3", "L4", "L5" }) Reserver("sam", livre);

        Assert.True(Reserver("sam", "L6").Acceptee);
        Assert.Equal(10, Consulter().Executer("sam")!.Plafond);
    }

    [Fact]
    public void Un_doublon_est_refuse_et_rien_n_est_enregistre()
    {
        Reserver("lea", "L1");

        var resultat = Reserver("lea", "L1");

        Assert.Equal(MotifRefusReservation.DejaReservee, resultat.Motif);
        Assert.Single(Consulter().Executer("lea")!.Reservations);
    }

    [Theory]
    [InlineData("inconnu", "L1", "m1", MotifRefusReservation.UsagerInconnu)]
    [InlineData("lea", "L99", "m1", MotifRefusReservation.LivreInconnu)]
    [InlineData("lea", "L1", "m99", MotifRefusReservation.MediathequeInconnue)]
    public void Une_reference_inconnue_est_refusee_et_rien_n_est_enregistre(
        string usager, string livre, string retrait, MotifRefusReservation attendu)
    {
        var resultat = Reserver(usager, livre, retrait);

        Assert.False(resultat.Acceptee);
        Assert.Equal(attendu, resultat.Motif);
        Assert.Empty(_depot.ListerPourUsager(usager));
    }

    // Consulter

    [Fact]
    public void Un_usager_sans_reservation_voit_zero_sur_son_plafond()
    {
        var vue = Consulter().Executer("lea")!;

        Assert.Equal(0, vue.Actives);
        Assert.Equal(5, vue.Plafond);
        Assert.Empty(vue.Reservations);
    }

    [Fact]
    public void Consulter_un_usager_inconnu_renvoie_absent()
    {
        Assert.Null(Consulter().Executer("inconnu"));
    }

    [Fact]
    public void Chaque_usager_ne_voit_que_ses_reservations()
    {
        Reserver("lea", "L1");
        Reserver("sam", "L2");

        Assert.Equal("L'Étranger", Assert.Single(Consulter().Executer("lea")!.Reservations).Livre.Titre);
    }

    // Annuler

    private ResultatAnnulationReservation? Annuler(Guid numero) =>
        new AnnulerReservation(_depot).Executer(numero);

    [Fact]
    public void Annuler_une_reservation_libere_une_place()
    {
        var numero = Reserver("lea", "L1").Numero!.Value;

        var resultat = Annuler(numero);
        var vue = Consulter().Executer("lea")!;

        Assert.True(resultat!.Acceptee);
        Assert.Equal(0, vue.Actives);
        Assert.Equal(StatutReservation.Annulee, Assert.Single(vue.Reservations).Statut);
    }

    [Fact]
    public void Annuler_deux_fois_est_refuse()
    {
        var numero = Reserver("lea", "L1").Numero!.Value;
        Annuler(numero);

        Assert.Equal(MotifRefusReservation.AnnulationImpossible, Annuler(numero)!.Motif);
    }

    [Fact]
    public void Annuler_une_reservation_inconnue_renvoie_absent()
    {
        Assert.Null(Annuler(Guid.NewGuid()));
    }

    // Rechercher

    [Theory]
    [InlineData("hugo", 2)]
    [InlineData("VICTOR", 2)]
    [InlineData("etranger", 1)]
    [InlineData("zola", 1)]
    [InlineData("", 7)]
    [InlineData("introuvable", 0)]
    public void La_recherche_porte_sur_le_titre_et_l_auteur_sans_tenir_compte_des_accents(string texte, int attendus)
    {
        var resultats = Rechercher().Executer(texte);

        Assert.Equal(attendus, resultats.Count);
    }

    [Fact]
    public void Un_resultat_indique_la_mediatheque_ou_le_livre_est_en_rayon()
    {
        var livre = Assert.Single(Rechercher().Executer("Camus"));

        Assert.Equal("L1", livre.Id);
        Assert.Equal("Médiathèque de la Gare", livre.Mediatheque.Nom);
    }
    [Fact]
    public void Un_resultat_donne_l_isbn_et_l_adresse_de_la_couverture()
    {
        var livre = Assert.Single(Rechercher().Executer("Camus"));

        Assert.Equal("9782070360024", livre.Isbn);
        Assert.Equal("https://couvertures.test/etranger.jpg", livre.Couverture);
    }

    [Fact]
    public void Un_livre_sans_couverture_connue_n_en_a_pas()
    {
        Assert.Null(Assert.Single(Rechercher().Executer("Germinal")).Couverture);
    }

    [Fact]
    public void Une_reservation_porte_la_couverture_de_son_livre()
    {
        Reserver("lea", "L1");

        Assert.Equal("https://couvertures.test/etranger.jpg", Assert.Single(Consulter().Executer("lea")!.Reservations).Livre.Couverture);
    }

    /// <summary>Double de test : des couvertures connues d'avance, par ISBN.</summary>
    private sealed class CouverturesFixes(Dictionary<string, string> adresses) : ICouvertures
    {
        public string? Adresse(Livre livre) => adresses.GetValueOrDefault(livre.Isbn);
    }
}
