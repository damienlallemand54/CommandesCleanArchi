namespace Commandes.Domain;

public sealed record ResultatCreation(Commande? Commande, MotifRefus? Motif)
{
    public bool Accepte => Commande is not null;

    internal static ResultatCreation Acceptee(Commande commande) => new(commande, null);
    internal static ResultatCreation Refusee(MotifRefus motif) => new(null, motif);
}

public sealed record ResultatTransition(bool Accepte, MotifRefus? Motif)
{
    internal static readonly ResultatTransition Acceptee = new(true, null);
    internal static readonly ResultatTransition Refusee = new(false, MotifRefus.TransitionInterdite);
}
