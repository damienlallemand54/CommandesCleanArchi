namespace Commandes.Domain.Reservations;

public sealed record ResultatDemande(Reservation? Reservation, MotifRefusReservation? Motif)
{
    public bool Acceptee => Reservation is not null;

    internal static ResultatDemande Ok(Reservation reservation) => new(reservation, null);
    internal static ResultatDemande Refusee(MotifRefusReservation motif) => new(null, motif);
}

public sealed record ResultatAnnulation(bool Acceptee, MotifRefusReservation? Motif)
{
    internal static readonly ResultatAnnulation Ok = new(true, null);
    internal static readonly ResultatAnnulation Impossible = new(false, MotifRefusReservation.AnnulationImpossible);
}
