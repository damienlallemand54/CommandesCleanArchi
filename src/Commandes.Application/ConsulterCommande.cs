using System;
using System.Linq;
using Commandes.Domain;

namespace Commandes.Application;

public sealed class ConsulterCommande(IDepotCommandes depot)
{
    /// <summary>Renvoie null si la commande est absente.</summary>
    public CommandeDto? Executer(Guid numero) =>
        depot.Trouver(numero) is { } commande ? VersDto(commande) : null;

    private static CommandeDto VersDto(Commande commande) => new(
        commande.Id,
        commande.Lignes.Select(l => new LigneDto(l.ProduitId, l.Quantite, l.PrixUnitaire)).ToList(),
        commande.Total,
        commande.Statut);
}
