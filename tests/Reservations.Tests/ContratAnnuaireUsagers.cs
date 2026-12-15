using Reservations.Application;
using Reservations.Domain;
using Reservations.Infrastructure;
using Microsoft.Data.Sqlite;

namespace Reservations.Tests;

/// <summary>Test de contrat : les mêmes tests sur chaque implémentation de IAnnuaireUsagers.</summary>
public abstract class ContratAnnuaireUsagers
{
    protected static readonly Usager Lea = new("lea", "Léa", Profil.Etudiant, "m1");
    protected static readonly Usager Sam = new("sam", "Sam", Profil.Enseignant, "m2");

    /// <summary>Un annuaire qui contient Léa puis Sam.</summary>
    protected abstract IAnnuaireUsagers CreerAnnuaire();

    [Fact]
    public void Les_usagers_se_relisent_a_l_identique_et_dans_l_ordre()
    {
        var annuaire = CreerAnnuaire();

        Assert.Equal([Lea, Sam], annuaire.Lister());
        Assert.Equal(Sam, annuaire.Trouver("sam"));
    }

    [Fact]
    public void Un_usager_inconnu_est_absent()
    {
        Assert.Null(CreerAnnuaire().Trouver("inconnu"));
    }

    [Fact]
    public void Un_changement_de_mediatheque_preferee_est_conserve()
    {
        var annuaire = CreerAnnuaire();

        annuaire.Enregistrer(Lea with { MediathequePrefereeId = "m2" });

        Assert.Equal("m2", annuaire.Trouver("lea")!.MediathequePrefereeId);
        Assert.Equal(2, annuaire.Lister().Count);
        Assert.Equal("lea", annuaire.Lister()[0].Id);
    }
}

public class AnnuaireUsagersEnMemoireTests : ContratAnnuaireUsagers
{
    protected override IAnnuaireUsagers CreerAnnuaire() => new AnnuaireUsagersEnMemoire([Lea, Sam]);
}

public sealed class AnnuaireUsagersSqliteTests : ContratAnnuaireUsagers, IDisposable
{
    private readonly string _fichier = Path.Combine(Path.GetTempPath(), $"usagers-{Guid.NewGuid()}.db");

    protected override IAnnuaireUsagers CreerAnnuaire()
    {
        var annuaire = new AnnuaireUsagersSqlite($"Data Source={_fichier}");
        annuaire.InitialiserSchema([Lea, Sam]);
        return annuaire;
    }

    [Fact]
    public void Initialiser_une_seconde_fois_n_ecrase_pas_les_preferences()
    {
        var annuaire = CreerAnnuaire();
        annuaire.Enregistrer(Lea with { MediathequePrefereeId = "m2" });

        var relu = CreerAnnuaire();

        Assert.Equal("m2", relu.Trouver("lea")!.MediathequePrefereeId);
    }

    public void Dispose()
    {
        SqliteConnection.ClearAllPools();
        File.Delete(_fichier);
    }
}
