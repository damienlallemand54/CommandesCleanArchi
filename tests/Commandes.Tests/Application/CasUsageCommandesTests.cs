using Commandes.Application;
using Commandes.Domain;
using Commandes.Infrastructure;

namespace Commandes.Tests.Application;

public class CasUsageCommandesTests
{
    private static readonly DemandeCreationCommande DeuxArticlesA8Euros =
        new([new LigneDto("P1", 1, 8m), new LigneDto("P2", 1, 8m)]);

    [Fact]
    public void Une_commande_creee_se_retrouve_par_son_numero_avec_ses_lignes_et_son_total()
    {
        var depot = new DepotCommandesEnMemoire();
        var creer = new CreerCommande(depot);
        var consulter = new ConsulterCommande(depot);

        var creation = creer.Executer(DeuxArticlesA8Euros);
        var commande = consulter.Executer(creation.Numero!.Value);

        Assert.True(creation.Acceptee);
        Assert.NotNull(commande);
        Assert.Equal(creation.Numero, commande.Numero);
        Assert.Equal(DeuxArticlesA8Euros.Lignes, commande.Lignes);
        Assert.Equal(16m, commande.Total);
        Assert.Equal(StatutCommande.Creee, commande.Statut);
    }

    [Fact]
    public void Un_numero_inconnu_est_signale_absent()
    {
        var consulter = new ConsulterCommande(new DepotCommandesEnMemoire());

        Assert.Null(consulter.Executer(Guid.NewGuid()));
    }

    [Fact]
    public void Une_commande_refusee_n_est_jamais_enregistree()
    {
        var espion = new DepotEspion();
        var creer = new CreerCommande(espion);

        var creation = creer.Executer(new DemandeCreationCommande([]));

        Assert.False(creation.Acceptee);
        Assert.Null(creation.Numero);
        Assert.Equal(MotifRefus.AucuneLigne, creation.Motif);
        Assert.Equal(0, espion.AppelsEnregistrer);
    }

    [Fact]
    public void Une_commande_acceptee_est_enregistree_une_seule_fois()
    {
        var espion = new DepotEspion();

        new CreerCommande(espion).Executer(DeuxArticlesA8Euros);

        Assert.Equal(1, espion.AppelsEnregistrer);
    }
}
