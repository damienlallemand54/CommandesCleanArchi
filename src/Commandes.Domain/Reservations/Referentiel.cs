namespace Commandes.Domain.Reservations;

/// <summary>Objets valeur du référentiel : un usager, une médiathèque du réseau, un livre du catalogue.</summary>
public sealed record Usager(string Id, string Nom, Profil Profil, string MediathequeId);

public sealed record Mediatheque(string Id, string Nom);

public sealed record Livre(string Id, string Titre, string Auteur, string MediathequeId);
