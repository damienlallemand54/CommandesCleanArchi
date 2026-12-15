using System;
using System.Collections.Generic;
using Commandes.Domain.Reservations;

namespace Commandes.Application.Reservations;

public sealed record UsagerDto(string Id, string Nom, Profil Profil, string MediathequeId);

public sealed record MediathequeDto(string Id, string Nom);

public sealed record LivreDto(string Id, string Titre, string Auteur, MediathequeDto Mediatheque);

public sealed record DemandeReservation(string UsagerId, string LivreId, string MediathequeRetraitId);

public sealed record ResultatReservation(bool Acceptee, Guid? Numero, MotifRefusReservation? Motif);

public sealed record LivreResumeDto(string Titre, string Auteur);

public sealed record ReservationDto(Guid Numero, LivreResumeDto Livre, MediathequeDto Retrait, StatutReservation Statut);

public sealed record ReservationsUsagerDto(int Actives, int Plafond, IReadOnlyList<ReservationDto> Reservations);

public sealed record ResultatAnnulationReservation(bool Acceptee, MotifRefusReservation? Motif);
