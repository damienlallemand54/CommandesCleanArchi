using System;
using System.Collections.Generic;
using Reservations.Domain;

namespace Reservations.Application;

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

    void Enregistrer(Usager usager);
}

/// <summary>Port sortant : stockage des réservations.</summary>
public interface IDepotReservations
{
    void Enregistrer(Reservation reservation);

    Reservation? Trouver(Guid id);

    /// <summary>Toutes les réservations de l'usager, dans l'ordre où elles ont été faites.</summary>
    IReadOnlyList<Reservation> ListerPourUsager(string usagerId);
}

/// <summary>Port sortant : l'image de couverture d'un livre, fournie par un service extérieur.</summary>
public interface ICouvertures
{
    /// <summary>Adresse de l'image, ou null si ce livre n'a pas de couverture connue.</summary>
    string? Adresse(Livre livre);
}
