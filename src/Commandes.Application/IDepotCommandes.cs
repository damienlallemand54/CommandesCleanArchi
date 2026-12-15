using System;
using Commandes.Domain;

namespace Commandes.Application;

/// <summary>Port sortant : défini par Application, réalisé par Infrastructure.</summary>
public interface IDepotCommandes
{
    void Enregistrer(Commande commande);

    /// <summary>Renvoie null si aucune commande ne porte ce numéro.</summary>
    Commande? Trouver(Guid id);
}
