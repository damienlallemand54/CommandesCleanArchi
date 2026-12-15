using Commandes.Application;
using Commandes.Infrastructure;
using Microsoft.Data.Sqlite;

namespace Commandes.Tests.Infrastructure;

/// <summary>Vraie base SQLite dans un fichier temporaire, supprimé après chaque test.</summary>
public sealed class DepotCommandesSqliteTests : ContratDepotCommandes, IDisposable
{
    private readonly string _fichier = Path.Combine(Path.GetTempPath(), $"commandes-{Guid.NewGuid()}.db");

    protected override IDepotCommandes CreerDepotVide()
    {
        var depot = new DepotCommandesSqlite($"Data Source={_fichier}");
        depot.InitialiserSchema();
        return depot;
    }

    public void Dispose()
    {
        SqliteConnection.ClearAllPools();
        File.Delete(_fichier);
    }
}
