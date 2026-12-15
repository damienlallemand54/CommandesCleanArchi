using System.Linq;
using Commandes.Domain;

namespace Commandes.Application;

public sealed class CreerCommande(IDepotCommandes depot)
{
    public ResultatCreationCommande Executer(DemandeCreationCommande demande)
    {
        var lignes = demande.Lignes.Select(l => new LigneCommande(l.ProduitId, l.Quantite, l.PrixUnitaire));
        var resultat = Commande.Creer(lignes); // le Domain décide

        if (!resultat.Accepte) return new ResultatCreationCommande(false, null, resultat.Motif);

        depot.Enregistrer(resultat.Commande!);
        return new ResultatCreationCommande(true, resultat.Commande!.Id, null);
    }
}
