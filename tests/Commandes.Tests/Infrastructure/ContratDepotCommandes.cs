using Commandes.Application;
using Commandes.Domain;

namespace Commandes.Tests.Infrastructure;

/// <summary>
/// Test de contrat (slide 48) : les mêmes tests s'exécutent sur chaque implémentation du port.
/// Chaque classe dérivée fournit son dépôt, vide au départ.
/// </summary>
public abstract class ContratDepotCommandes
{
    protected abstract IDepotCommandes CreerDepotVide();

    private static Commande NouvelleCommande(params LigneCommande[] lignes) => Commande.Creer(lignes).Commande!;

    [Fact]
    public void Une_commande_enregistree_se_relit_a_l_identique()
    {
        var depot = CreerDepotVide();
        var commande = NouvelleCommande(
            new LigneCommande("P1", 2, 8m),
            new LigneCommande("P2", 3, 19.99m),
            new LigneCommande("P3", 1, 0.1m));

        depot.Enregistrer(commande);
        var relue = depot.Trouver(commande.Id);

        Assert.NotNull(relue);
        Assert.Equal(commande.Id, relue.Id);
        Assert.Equal(commande.Lignes, relue.Lignes);
        Assert.Equal(76.07m, relue.Total);
        Assert.Equal(StatutCommande.Creee, relue.Statut);
    }

    [Fact]
    public void Le_statut_est_conserve()
    {
        var depot = CreerDepotVide();
        var commande = NouvelleCommande(new LigneCommande("P1", 1, 8m));
        commande.Payer();

        depot.Enregistrer(commande);

        Assert.Equal(StatutCommande.Payee, depot.Trouver(commande.Id)!.Statut);
    }

    [Fact]
    public void Un_numero_jamais_attribue_est_absent()
    {
        var depot = CreerDepotVide();
        depot.Enregistrer(NouvelleCommande(new LigneCommande("P1", 1, 8m)));

        Assert.Null(depot.Trouver(Guid.NewGuid()));
    }

    [Fact]
    public void Deux_commandes_restent_distinctes()
    {
        var depot = CreerDepotVide();
        var premiere = NouvelleCommande(new LigneCommande("P1", 1, 8m));
        var seconde = NouvelleCommande(new LigneCommande("P2", 4, 2.5m));

        depot.Enregistrer(premiere);
        depot.Enregistrer(seconde);

        Assert.Equal(8m, depot.Trouver(premiere.Id)!.Total);
        Assert.Equal(10m, depot.Trouver(seconde.Id)!.Total);
    }
}
