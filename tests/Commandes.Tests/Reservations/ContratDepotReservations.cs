using Commandes.Application.Reservations;
using Commandes.Domain.Reservations;
using Commandes.Infrastructure.Reservations;
using Microsoft.Data.Sqlite;

namespace Commandes.Tests.Reservations;

/// <summary>Test de contrat : les mêmes tests sur chaque implémentation de IDepotReservations.</summary>
public abstract class ContratDepotReservations
{
    protected abstract IDepotReservations CreerDepotVide();

    private static Reservation Nouvelle(string usager, string livre, string retrait = "m1") =>
        Reservation.Demander(usager, Profil.Etudiant, [], livre, retrait).Reservation!;

    [Fact]
    public void Une_reservation_enregistree_se_relit_a_l_identique()
    {
        var depot = CreerDepotVide();
        var reservation = Nouvelle("lea", "L1", "m2");

        depot.Enregistrer(reservation);
        var relue = depot.Trouver(reservation.Id);

        Assert.NotNull(relue);
        Assert.Equal(reservation.Id, relue.Id);
        Assert.Equal("lea", relue.UsagerId);
        Assert.Equal("L1", relue.LivreId);
        Assert.Equal("m2", relue.MediathequeRetraitId);
        Assert.Equal(StatutReservation.Active, relue.Statut);
    }

    [Fact]
    public void Une_annulation_enregistree_est_conservee_sans_doublon()
    {
        var depot = CreerDepotVide();
        var reservation = Nouvelle("lea", "L1");
        depot.Enregistrer(reservation);

        reservation.Annuler();
        depot.Enregistrer(reservation);

        Assert.Equal(StatutReservation.Annulee, depot.Trouver(reservation.Id)!.Statut);
        Assert.Single(depot.ListerPourUsager("lea"));
    }

    [Fact]
    public void Lister_ne_renvoie_que_les_reservations_de_l_usager_dans_l_ordre()
    {
        var depot = CreerDepotVide();
        var premiere = Nouvelle("lea", "L1");
        var autre = Nouvelle("sam", "L2");
        var seconde = Nouvelle("lea", "L3");

        depot.Enregistrer(premiere);
        depot.Enregistrer(autre);
        depot.Enregistrer(seconde);

        Assert.Equal([premiere.Id, seconde.Id], depot.ListerPourUsager("lea").Select(r => r.Id));
    }

    [Fact]
    public void Un_numero_jamais_attribue_est_absent()
    {
        var depot = CreerDepotVide();
        depot.Enregistrer(Nouvelle("lea", "L1"));

        Assert.Null(depot.Trouver(Guid.NewGuid()));
        Assert.Empty(depot.ListerPourUsager("inconnu"));
    }
}

public class DepotReservationsEnMemoireTests : ContratDepotReservations
{
    protected override IDepotReservations CreerDepotVide() => new DepotReservationsEnMemoire();
}

public sealed class DepotReservationsSqliteTests : ContratDepotReservations, IDisposable
{
    private readonly string _fichier = Path.Combine(Path.GetTempPath(), $"reservations-{Guid.NewGuid()}.db");

    protected override IDepotReservations CreerDepotVide()
    {
        var depot = new DepotReservationsSqlite($"Data Source={_fichier}");
        depot.InitialiserSchema();
        return depot;
    }

    public void Dispose()
    {
        SqliteConnection.ClearAllPools();
        File.Delete(_fichier);
    }
}
