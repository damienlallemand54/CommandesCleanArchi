using System;
using System.Collections.Generic;
using System.Linq;

namespace Commandes.Domain;

/// <summary>Entité racine de l'agrégat Commande : identifiée par son Id, elle protège ses lignes et son statut.</summary>
public sealed class Commande
{
    public Guid Id { get; }
    public IReadOnlyList<LigneCommande> Lignes { get; }
    public StatutCommande Statut { get; private set; }

    /// <summary>R2 : le total est toujours calculé, jamais saisi.</summary>
    public decimal Total => Lignes.Sum(l => l.SousTotal);

    private Commande(Guid id, IReadOnlyList<LigneCommande> lignes, StatutCommande statut)
    {
        Id = id;
        Lignes = lignes;
        Statut = statut;
    }

    /// <summary>R1 : au moins une ligne, et chaque ligne doit être valide.</summary>
    public static ResultatCreation Creer(IEnumerable<LigneCommande> lignes)
    {
        var copie = lignes.ToList().AsReadOnly();
        if (copie.Count == 0) return ResultatCreation.Refusee(MotifRefus.AucuneLigne);

        foreach (var ligne in copie)
        {
            if (ligne.Valider() is { } motif) return ResultatCreation.Refusee(motif);
        }

        return ResultatCreation.Acceptee(new Commande(Guid.NewGuid(), copie, StatutCommande.Creee));
    }

    /// <summary>Reconstruit une commande déjà validée et enregistrée (utilisé par les dépôts à la relecture).</summary>
    public static Commande Reconstituer(Guid id, IEnumerable<LigneCommande> lignes, StatutCommande statut) =>
        new(id, lignes.ToList().AsReadOnly(), statut);

    // R3 et R4 : chaîne stricte créée → payée → expédiée, annulation avant expédition seulement.
    public ResultatTransition Payer() => PasserA(StatutCommande.Payee, depuis: [StatutCommande.Creee]);

    public ResultatTransition Expedier() => PasserA(StatutCommande.Expediee, depuis: [StatutCommande.Payee]);

    public ResultatTransition Annuler() =>
        PasserA(StatutCommande.Annulee, depuis: [StatutCommande.Creee, StatutCommande.Payee]);

    private ResultatTransition PasserA(StatutCommande cible, StatutCommande[] depuis)
    {
        if (!depuis.Contains(Statut)) return ResultatTransition.Refusee;
        Statut = cible;
        return ResultatTransition.Acceptee;
    }
}
