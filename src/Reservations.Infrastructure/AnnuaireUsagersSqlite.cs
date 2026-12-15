using Dapper;
using Microsoft.Data.Sqlite;
using Reservations.Application;
using Reservations.Domain;

namespace Reservations.Infrastructure;

/// <summary>Adaptateur SQLite de l'annuaire : la médiathèque préférée survit au redémarrage.</summary>
public sealed class AnnuaireUsagersSqlite(string chaineConnexion) : IAnnuaireUsagers
{
    /// <summary>Crée la table et y ajoute les usagers initiaux absents, sans écraser ceux qui existent déjà.</summary>
    public void InitialiserSchema(IEnumerable<Usager> usagersInitiaux)
    {
        using var connexion = Ouvrir();
        connexion.Execute("""
            CREATE TABLE IF NOT EXISTS usagers (
                id                      TEXT PRIMARY KEY,
                nom                     TEXT NOT NULL,
                profil                  TEXT NOT NULL,
                mediatheque_preferee_id TEXT NOT NULL
            );
            """);
        connexion.Execute(
            """
            INSERT INTO usagers (id, nom, profil, mediatheque_preferee_id)
            VALUES (@Id, @Nom, @Profil, @MediathequePrefereeId)
            ON CONFLICT (id) DO NOTHING
            """,
            usagersInitiaux.Select(Parametres));
    }

    public IReadOnlyList<Usager> Lister()
    {
        using var connexion = Ouvrir();
        return connexion.Query<LigneLue>($"{Selection} ORDER BY rowid").Select(VersUsager).ToList();
    }

    public Usager? Trouver(string id)
    {
        using var connexion = Ouvrir();
        var ligne = connexion.QuerySingleOrDefault<LigneLue>($"{Selection} WHERE id = @id", new { id });
        return ligne is null ? null : VersUsager(ligne);
    }

    public void Enregistrer(Usager usager)
    {
        using var connexion = Ouvrir();
        connexion.Execute(
            """
            INSERT INTO usagers (id, nom, profil, mediatheque_preferee_id)
            VALUES (@Id, @Nom, @Profil, @MediathequePrefereeId)
            ON CONFLICT (id) DO UPDATE SET
                nom = excluded.nom,
                profil = excluded.profil,
                mediatheque_preferee_id = excluded.mediatheque_preferee_id
            """,
            Parametres(usager));
    }

    private const string Selection = """
        SELECT id AS Id, nom AS Nom, profil AS Profil, mediatheque_preferee_id AS MediathequePrefereeId
        FROM usagers
        """;

    private static object Parametres(Usager u) =>
        new { u.Id, u.Nom, Profil = u.Profil.ToString(), u.MediathequePrefereeId };

    private static Usager VersUsager(LigneLue l) =>
        new(l.Id, l.Nom, Enum.Parse<Profil>(l.Profil), l.MediathequePrefereeId);

    private SqliteConnection Ouvrir()
    {
        var connexion = new SqliteConnection(chaineConnexion);
        connexion.Open();
        return connexion;
    }

    private sealed class LigneLue
    {
        public string Id { get; set; } = "";
        public string Nom { get; set; } = "";
        public string Profil { get; set; } = "";
        public string MediathequePrefereeId { get; set; } = "";
    }
}
