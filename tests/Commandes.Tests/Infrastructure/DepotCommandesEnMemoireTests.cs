using Commandes.Application;
using Commandes.Infrastructure;

namespace Commandes.Tests.Infrastructure;

public class DepotCommandesEnMemoireTests : ContratDepotCommandes
{
    protected override IDepotCommandes CreerDepotVide() => new DepotCommandesEnMemoire();
}
