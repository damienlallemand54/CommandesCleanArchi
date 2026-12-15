namespace Reservations.Domain;

/// <summary>Objets valeur du référentiel : un usager, une médiathèque du réseau, un livre du catalogue.</summary>
public sealed record Usager(string Id, string Nom, Profil Profil, string MediathequePrefereeId);

public sealed record Mediatheque(string Id, string Nom);

/// <summary>Un livre du catalogue, identifié dans le monde par son ISBN-13.</summary>
public sealed record Livre(string Id, string Titre, string Auteur, string MediathequeId, string Isbn);
