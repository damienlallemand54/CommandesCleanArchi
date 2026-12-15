using Commandes.Domain;

namespace Commandes.Tests.Domain;

public class CommandeTests
{
    private static LigneCommande Ligne(string produit = "P1", int quantite = 1, decimal prix = 8m) =>
        new(produit, quantite, prix);

    private static Commande CommandeCreee() => Commande.Creer([Ligne()]).Commande!;

    // R1 · au moins une ligne

    [Fact]
    public void Une_commande_sans_ligne_est_refusee()
    {
        var resultat = Commande.Creer([]);

        Assert.False(resultat.Accepte);
        Assert.Null(resultat.Commande);
        Assert.Equal(MotifRefus.AucuneLigne, resultat.Motif);
    }

    [Fact]
    public void Une_commande_avec_une_ligne_est_creee_avec_un_identifiant_et_le_statut_creee()
    {
        var resultat = Commande.Creer([Ligne()]);

        Assert.True(resultat.Accepte);
        Assert.NotEqual(Guid.Empty, resultat.Commande!.Id);
        Assert.Equal(StatutCommande.Creee, resultat.Commande.Statut);
        Assert.Single(resultat.Commande.Lignes);
    }

    [Fact]
    public void Deux_commandes_ont_des_identifiants_differents()
    {
        Assert.NotEqual(CommandeCreee().Id, CommandeCreee().Id);
    }

    // Validité d'une ligne

    [Theory]
    [InlineData("", 1, 8, MotifRefus.ProduitManquant)]
    [InlineData("  ", 1, 8, MotifRefus.ProduitManquant)]
    [InlineData("P1", 0, 8, MotifRefus.QuantiteInvalide)]
    [InlineData("P1", -2, 8, MotifRefus.QuantiteInvalide)]
    [InlineData("P1", 1, 0, MotifRefus.PrixInvalide)]
    [InlineData("P1", 1, -5, MotifRefus.PrixInvalide)]
    public void Une_ligne_invalide_refuse_la_commande(string produit, int quantite, int prix, MotifRefus attendu)
    {
        var resultat = Commande.Creer([Ligne(), Ligne(produit, quantite, prix)]);

        Assert.False(resultat.Accepte);
        Assert.Equal(attendu, resultat.Motif);
    }

    // R2 · total calculé

    [Fact]
    public void Le_total_est_la_somme_des_quantites_par_prix_unitaire()
    {
        var commande = Commande.Creer([Ligne("P1", 2, 8m), Ligne("P2", 1, 3.5m)]).Commande!;

        Assert.Equal(19.5m, commande.Total);
    }

    // R3 · statut créée → payée → expédiée

    [Fact]
    public void Une_commande_creee_peut_etre_payee()
    {
        var commande = CommandeCreee();

        var resultat = commande.Payer();

        Assert.True(resultat.Accepte);
        Assert.Equal(StatutCommande.Payee, commande.Statut);
    }

    [Fact]
    public void Une_commande_payee_peut_etre_expediee()
    {
        var commande = CommandeCreee();
        commande.Payer();

        var resultat = commande.Expedier();

        Assert.True(resultat.Accepte);
        Assert.Equal(StatutCommande.Expediee, commande.Statut);
    }

    [Fact]
    public void Une_commande_non_payee_ne_peut_pas_etre_expediee()
    {
        var commande = CommandeCreee();

        var resultat = commande.Expedier();

        Assert.False(resultat.Accepte);
        Assert.Equal(MotifRefus.TransitionInterdite, resultat.Motif);
        Assert.Equal(StatutCommande.Creee, commande.Statut);
    }

    [Fact]
    public void Une_commande_ne_peut_pas_etre_payee_deux_fois()
    {
        var commande = CommandeCreee();
        commande.Payer();

        var resultat = commande.Payer();

        Assert.False(resultat.Accepte);
        Assert.Equal(StatutCommande.Payee, commande.Statut);
    }

    // R4 · annulation

    [Fact]
    public void Une_commande_creee_peut_etre_annulee()
    {
        var commande = CommandeCreee();

        var resultat = commande.Annuler();

        Assert.True(resultat.Accepte);
        Assert.Equal(StatutCommande.Annulee, commande.Statut);
    }

    [Fact]
    public void Une_commande_payee_peut_etre_annulee()
    {
        var commande = CommandeCreee();
        commande.Payer();

        var resultat = commande.Annuler();

        Assert.True(resultat.Accepte);
        Assert.Equal(StatutCommande.Annulee, commande.Statut);
    }

    [Fact]
    public void Une_commande_expediee_ne_peut_pas_etre_annulee()
    {
        var commande = CommandeCreee();
        commande.Payer();
        commande.Expedier();

        var resultat = commande.Annuler();

        Assert.False(resultat.Accepte);
        Assert.Equal(MotifRefus.TransitionInterdite, resultat.Motif);
        Assert.Equal(StatutCommande.Expediee, commande.Statut);
    }

    [Fact]
    public void Une_commande_annulee_ne_peut_plus_changer_de_statut()
    {
        var commande = CommandeCreee();
        commande.Annuler();

        Assert.False(commande.Payer().Accepte);
        Assert.False(commande.Expedier().Accepte);
        Assert.False(commande.Annuler().Accepte);
        Assert.Equal(StatutCommande.Annulee, commande.Statut);
    }
}
