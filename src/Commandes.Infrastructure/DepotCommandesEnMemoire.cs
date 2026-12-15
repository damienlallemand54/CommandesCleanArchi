using Commandes.Application;
using Commandes.Domain;

namespace Commandes.Infrastructure;

/// <summary>Adaptateur du port IDepotCommandes : garde les commandes dans un dictionnaire.</summary>
public sealed class DepotCommandesEnMemoire : IDepotCommandes
{
    private readonly Dictionary<Guid, Commande> _commandes = [];

    public void Enregistrer(Commande commande) => _commandes[commande.Id] = commande;

    public Commande? Trouver(Guid id) => _commandes.GetValueOrDefault(id);
}
