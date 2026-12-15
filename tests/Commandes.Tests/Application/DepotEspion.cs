using Commandes.Application;
using Commandes.Domain;

namespace Commandes.Tests.Application;

/// <summary>Double écrit à la main : compte les appels à Enregistrer (slide 29).</summary>
internal sealed class DepotEspion : IDepotCommandes
{
    public int AppelsEnregistrer { get; private set; }

    public void Enregistrer(Commande commande) => AppelsEnregistrer++;

    public Commande? Trouver(Guid id) => null;
}
