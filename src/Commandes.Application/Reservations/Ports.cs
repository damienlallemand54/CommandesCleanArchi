using System;
using System.Collections.Generic;
using Commandes.Domain.Reservations;

namespace Commandes.Application.Reservations;

/// <summary>Port sortant : livres et médiathèques du réseau.</summary>
public interface ICatalogue
{
    /// <summary>Livres dont le titre ou l'auteur contient le texte ; tous les livres si le texte est vide.</summary>
    IReadOnlyList<Livre> Rechercher(string texte);

    Livre? TrouverLivre(string id);

    IReadOnlyList<Mediatheque> Mediatheques();

    Mediatheque? TrouverMediatheque(string id);
}

/// <summary>Port sortant : usagers inscrits dans le réseau.</summary>
public interface IAnnuaireUsagers
{
    IReadOnlyList<Usager> Lister();

    Usager? Trouver(string id);
}

/// <summary>Port sortant : stockage des réservations.</summary>
public interface IDepotReservations
{
    void Enregistrer(Reservation reservation);

    Reservation? Trouver(Guid id);

    /// <summary>Toutes les réservations de l'usager, dans l'ordre où elles ont été faites.</summary>
    IReadOnlyList<Reservation> ListerPourUsager(string usagerId);
}
