using Commandes.Application.Reservations;
using Commandes.Domain.Reservations;
using Dapper;
using Microsoft.Data.Sqlite;

namespace Commandes.Infrastructure.Reservations;

/// <summary>Adaptateur SQLite du port IDepotReservations. Le SQL n'existe qu'ici.</summary>
public sealed class DepotReservationsSqlite(string chaineConnexion) : IDepotReservations
{
    public void InitialiserSchema()
    {
        using var connexion = Ouvrir();
        connexion.Execute("""
            CREATE TABLE IF NOT EXISTS reservations (
                id            TEXT PRIMARY KEY,
                usager_id     TEXT NOT NULL,
                livre_id      TEXT NOT NULL,
                retrait_id    TEXT NOT NULL,
                statut        TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS ix_reservations_usager ON reservations (usager_id);
            """);
    }

    /// <summary>Insère, ou met à jour le statut sans changer l'ordre d'enregistrement (rowid conservé).</summary>
    public void Enregistrer(Reservation reservation)
    {
        using var connexion = Ouvrir();
        connexion.Execute(
            """
            INSERT INTO reservations (id, usager_id, livre_id, retrait_id, statut)
            VALUES (@id, @usagerId, @livreId, @retraitId, @statut)
            ON CONFLICT (id) DO UPDATE SET statut = excluded.statut
            """,
            new
            {
                id = reservation.Id.ToString(),
                usagerId = reservation.UsagerId,
                livreId = reservation.LivreId,
                retraitId = reservation.MediathequeRetraitId,
                statut = reservation.Statut.ToString(),
            });
    }

    public Reservation? Trouver(Guid id)
    {
        using var connexion = Ouvrir();
        var ligne = connexion.QuerySingleOrDefault<LigneLue>(
            $"{Selection} WHERE id = @id", new { id = id.ToString() });
        return ligne is null ? null : VersReservation(ligne);
    }

    public IReadOnlyList<Reservation> ListerPourUsager(string usagerId)
    {
        using var connexion = Ouvrir();
        return connexion
            .Query<LigneLue>($"{Selection} WHERE usager_id = @usagerId ORDER BY rowid", new { usagerId })
            .Select(VersReservation)
            .ToList();
    }

    private const string Selection = """
        SELECT id AS Id, usager_id AS UsagerId, livre_id AS LivreId, retrait_id AS RetraitId, statut AS Statut
        FROM reservations
        """;

    private static Reservation VersReservation(LigneLue l) => Reservation.Reconstituer(
        Guid.Parse(l.Id), l.UsagerId, l.LivreId, l.RetraitId, Enum.Parse<StatutReservation>(l.Statut));

    private SqliteConnection Ouvrir()
    {
        var connexion = new SqliteConnection(chaineConnexion);
        connexion.Open();
        return connexion;
    }

    private sealed class LigneLue
    {
        public string Id { get; set; } = "";
        public string UsagerId { get; set; } = "";
        public string LivreId { get; set; } = "";
        public string RetraitId { get; set; } = "";
        public string Statut { get; set; } = "";
    }
}
