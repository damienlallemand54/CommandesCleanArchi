using Commandes.Domain.Reservations;

namespace Commandes.Tests.Reservations;

public class LimiteReservationsTests
{
    // Slide 14 : dernière place libre puis premier refus, pour chaque profil.
    [Theory]
    [InlineData(4, Profil.Etudiant, true)]
    [InlineData(5, Profil.Etudiant, false)]
    [InlineData(5, Profil.Enseignant, true)]
    [InlineData(9, Profil.Enseignant, true)]
    [InlineData(10, Profil.Enseignant, false)]
    public void Chaque_profil_respecte_son_plafond(int actives, Profil profil, bool attendu)
    {
        Assert.Equal(attendu, LimiteReservations.PeutReserver(actives, profil));
    }

    [Fact]
    public void Le_plafond_est_de_5_pour_un_etudiant_et_de_10_pour_un_enseignant()
    {
        Assert.Equal(5, LimiteReservations.Plafond(Profil.Etudiant));
        Assert.Equal(10, LimiteReservations.Plafond(Profil.Enseignant));
    }
}

public class ReservationTests
{
    private static Reservation Active(string livre) =>
        Reservation.Demander("lea", Profil.Etudiant, [], livre, "m1").Reservation!;

    private static List<Reservation> Actives(int nombre) =>
        Enumerable.Range(1, nombre).Select(i => Active($"L{i}")).ToList();

    [Fact]
    public void Une_demande_dans_le_quota_cree_une_reservation_active()
    {
        var resultat = Reservation.Demander("lea", Profil.Etudiant, Actives(4), "L9", "m2");

        Assert.True(resultat.Acceptee);
        var reservation = resultat.Reservation!;
        Assert.NotEqual(Guid.Empty, reservation.Id);
        Assert.Equal("lea", reservation.UsagerId);
        Assert.Equal("L9", reservation.LivreId);
        Assert.Equal("m2", reservation.MediathequeRetraitId);
        Assert.Equal(StatutReservation.Active, reservation.Statut);
    }

    [Fact]
    public void Une_etudiante_avec_5_reservations_actives_est_refusee()
    {
        var resultat = Reservation.Demander("lea", Profil.Etudiant, Actives(5), "L9", "m1");

        Assert.False(resultat.Acceptee);
        Assert.Null(resultat.Reservation);
        Assert.Equal(MotifRefusReservation.PlafondAtteint, resultat.Motif);
    }

    [Fact]
    public void Un_enseignant_avec_5_reservations_actives_est_accepte()
    {
        Assert.True(Reservation.Demander("sam", Profil.Enseignant, Actives(5), "L9", "m1").Acceptee);
    }

    [Fact]
    public void Les_reservations_annulees_ne_comptent_pas_dans_le_quota()
    {
        var reservations = Actives(5);
        reservations[0].Annuler();

        Assert.True(Reservation.Demander("lea", Profil.Etudiant, reservations, "L9", "m1").Acceptee);
    }

    [Fact]
    public void Reserver_un_livre_deja_reserve_et_actif_est_refuse()
    {
        var resultat = Reservation.Demander("lea", Profil.Etudiant, [Active("L1")], "L1", "m1");

        Assert.False(resultat.Acceptee);
        Assert.Equal(MotifRefusReservation.DejaReservee, resultat.Motif);
    }

    [Fact]
    public void Reserver_a_nouveau_un_livre_dont_la_reservation_est_annulee_est_accepte()
    {
        var ancienne = Active("L1");
        ancienne.Annuler();

        Assert.True(Reservation.Demander("lea", Profil.Etudiant, [ancienne], "L1", "m1").Acceptee);
    }

    [Fact]
    public void Une_reservation_active_peut_etre_annulee()
    {
        var reservation = Active("L1");

        var resultat = reservation.Annuler();

        Assert.True(resultat.Acceptee);
        Assert.Equal(StatutReservation.Annulee, reservation.Statut);
        Assert.False(reservation.EstActive);
    }

    [Fact]
    public void Une_reservation_annulee_ne_peut_pas_etre_annulee_a_nouveau()
    {
        var reservation = Active("L1");
        reservation.Annuler();

        var resultat = reservation.Annuler();

        Assert.False(resultat.Acceptee);
        Assert.Equal(MotifRefusReservation.AnnulationImpossible, resultat.Motif);
    }
}
