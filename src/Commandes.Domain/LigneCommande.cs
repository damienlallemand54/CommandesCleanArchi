namespace Commandes.Domain;

/// <summary>Objet valeur : deux lignes aux mêmes valeurs sont égales, aucune identité propre.</summary>
public sealed record LigneCommande(string ProduitId, int Quantite, decimal PrixUnitaire)
{
    public decimal SousTotal => Quantite * PrixUnitaire;

    internal MotifRefus? Valider()
    {
        if (string.IsNullOrWhiteSpace(ProduitId)) return MotifRefus.ProduitManquant;
        if (Quantite < 1) return MotifRefus.QuantiteInvalide;
        if (PrixUnitaire <= 0) return MotifRefus.PrixInvalide;
        return null;
    }
}
