using System;
using System.Collections.Generic;
using System.Linq;

namespace Commandes.Domain.Reservations;

/// <summary>Entité (slide 15) : chaque réservation a son propre numéro, même pour le même livre.</summary>
public sealed class Reservation
{
    public Guid Id { get; }
    public string UsagerId { get; }
    public string LivreId { get; }
    public string MediathequeRetraitId { get; }
    public StatutReservation Statut { get; private set; }

    public bool EstActive => Statut == StatutReservation.Active;

    private Reservation(Guid id, string usagerId, string livreId, string mediathequeRetraitId, StatutReservation statut)
    {
        Id = id;
        UsagerId = usagerId;
        LivreId = livreId;
        MediathequeRetraitId = mediathequeRetraitId;
        Statut = statut;
    }

    /// <summary>
    /// Décide d'une demande à partir des réservations existantes de l'usager :
    /// pas de doublon actif pour le même livre, et pas au-delà du plafond de son profil.
    /// </summary>
    public static ResultatDemande Demander(
        string usagerId,
        Profil profil,
        IEnumerable<Reservation> reservationsDeLUsager,
        string livreId,
        string mediathequeRetraitId)
    {
        var actives = reservationsDeLUsager.Where(r => r.EstActive).ToList();

        if (actives.Any(r => r.LivreId == livreId))
            return ResultatDemande.Refusee(MotifRefusReservation.DejaReservee);

        if (!LimiteReservations.PeutReserver(actives.Count, profil))
            return ResultatDemande.Refusee(MotifRefusReservation.PlafondAtteint);

        return ResultatDemande.Ok(
            new Reservation(Guid.NewGuid(), usagerId, livreId, mediathequeRetraitId, StatutReservation.Active));
    }

    /// <summary>Reconstruit une réservation déjà enregistrée (utilisé par les dépôts à la relecture).</summary>
    public static Reservation Reconstituer(
        Guid id, string usagerId, string livreId, string mediathequeRetraitId, StatutReservation statut) =>
        new(id, usagerId, livreId, mediathequeRetraitId, statut);

    public ResultatAnnulation Annuler()
    {
        if (!EstActive) return ResultatAnnulation.Impossible;
        Statut = StatutReservation.Annulee;
        return ResultatAnnulation.Ok;
    }
}
