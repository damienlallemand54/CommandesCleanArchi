using System.Globalization;
using Commandes.Application;
using Commandes.Domain;
using Dapper;
using Microsoft.Data.Sqlite;

namespace Commandes.Infrastructure;

/// <summary>
/// Adaptateur SQLite du port IDepotCommandes. Le SQL n'existe qu'ici.
/// SQLite n'a ni Guid ni decimal natifs : on les stocke en TEXT, au format invariant, pour ne perdre aucun centime.
/// </summary>
public sealed class DepotCommandesSqlite(string chaineConnexion) : IDepotCommandes
{
    public void InitialiserSchema()
    {
        using var connexion = Ouvrir();
        connexion.Execute("""
            CREATE TABLE IF NOT EXISTS commandes (
                id     TEXT PRIMARY KEY,
                statut TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS lignes_commande (
                commande_id   TEXT    NOT NULL REFERENCES commandes(id),
                rang          INTEGER NOT NULL,
                produit_id    TEXT    NOT NULL,
                quantite      INTEGER NOT NULL,
                prix_unitaire TEXT    NOT NULL,
                PRIMARY KEY (commande_id, rang)
            );
            """);
    }

    public void Enregistrer(Commande commande)
    {
        using var connexion = Ouvrir();
        using var transaction = connexion.BeginTransaction();
        var id = commande.Id.ToString();

        connexion.Execute(
            "INSERT OR REPLACE INTO commandes (id, statut) VALUES (@id, @statut)",
            new { id, statut = commande.Statut.ToString() },
            transaction);
        connexion.Execute("DELETE FROM lignes_commande WHERE commande_id = @id", new { id }, transaction);
        connexion.Execute(
            """
            INSERT INTO lignes_commande (commande_id, rang, produit_id, quantite, prix_unitaire)
            VALUES (@id, @rang, @produitId, @quantite, @prix)
            """,
            commande.Lignes.Select((l, rang) => new
            {
                id,
                rang,
                produitId = l.ProduitId,
                quantite = l.Quantite,
                prix = l.PrixUnitaire.ToString(CultureInfo.InvariantCulture),
            }),
            transaction);

        transaction.Commit();
    }

    public Commande? Trouver(Guid id)
    {
        using var connexion = Ouvrir();
        var cle = id.ToString();

        var statut = connexion.QuerySingleOrDefault<string>(
            "SELECT statut FROM commandes WHERE id = @cle", new { cle });
        if (statut is null) return null;

        var lignes = connexion.Query<LigneLue>(
            """
            SELECT produit_id AS ProduitId, quantite AS Quantite, prix_unitaire AS PrixUnitaire
            FROM lignes_commande WHERE commande_id = @cle ORDER BY rang
            """,
            new { cle });

        return Commande.Reconstituer(
            id,
            lignes.Select(l => new LigneCommande(
                l.ProduitId,
                (int)l.Quantite,
                decimal.Parse(l.PrixUnitaire, CultureInfo.InvariantCulture))),
            Enum.Parse<StatutCommande>(statut));
    }

    private SqliteConnection Ouvrir()
    {
        var connexion = new SqliteConnection(chaineConnexion);
        connexion.Open();
        return connexion;
    }

    private sealed class LigneLue
    {
        public string ProduitId { get; set; } = "";
        public long Quantite { get; set; }
        public string PrixUnitaire { get; set; } = "";
    }
}
