using Commandes.Domain.Reservations;

namespace Commandes.Infrastructure.Reservations;

/// <summary>
/// Jeu de données de démonstration : les neuf médiathèques du réseau (slide 3), un petit catalogue,
/// et les deux usagers du cours (slide 11) : Léa, étudiante, et Sam, enseignant.
/// </summary>
public static class ReseauDeDemo
{
    public static readonly IReadOnlyList<Mediatheque> Mediatheques =
    [
        new("tilleuls", "Médiathèque des Tilleuls"),
        new("gare", "Médiathèque de la Gare"),
        new("rives", "Médiathèque des Rives"),
        new("centre", "Médiathèque du Centre"),
        new("parc", "Médiathèque du Parc"),
        new("moulins", "Médiathèque des Moulins"),
        new("colline", "Médiathèque de la Colline"),
        new("canal", "Médiathèque du Canal"),
        new("campus", "Médiathèque du Campus"),
    ];

    public static readonly IReadOnlyList<Livre> Livres =
    [
        new("etranger", "L'Étranger", "Albert Camus", "gare"),
        new("peste", "La Peste", "Albert Camus", "campus"),
        new("miserables", "Les Misérables", "Victor Hugo", "centre"),
        new("notre-dame", "Notre-Dame de Paris", "Victor Hugo", "rives"),
        new("germinal", "Germinal", "Émile Zola", "tilleuls"),
        new("assommoir", "L'Assommoir", "Émile Zola", "canal"),
        new("bovary", "Madame Bovary", "Gustave Flaubert", "parc"),
        new("bel-ami", "Bel-Ami", "Guy de Maupassant", "gare"),
        new("candide", "Candide", "Voltaire", "colline"),
        new("rouge-noir", "Le Rouge et le Noir", "Stendhal", "moulins"),
        new("petit-prince", "Le Petit Prince", "Antoine de Saint-Exupéry", "centre"),
        new("comte", "Le Comte de Monte-Cristo", "Alexandre Dumas", "rives"),
        new("mousquetaires", "Les Trois Mousquetaires", "Alexandre Dumas", "campus"),
        new("pere-goriot", "Le Père Goriot", "Honoré de Balzac", "parc"),
        new("fleurs-mal", "Les Fleurs du mal", "Charles Baudelaire", "canal"),
        new("vingt-mille", "Vingt Mille Lieues sous les mers", "Jules Verne", "tilleuls"),
        new("tour-monde", "Le Tour du monde en quatre-vingts jours", "Jules Verne", "colline"),
        new("liaisons", "Les Liaisons dangereuses", "Choderlos de Laclos", "moulins"),
    ];

    public static readonly IReadOnlyList<Usager> Usagers =
    [
        new("lea", "Léa", Profil.Etudiant, "tilleuls"),
        new("sam", "Sam", Profil.Enseignant, "campus"),
    ];

    /// <summary>Situation de départ de la slide 31 : quatre réservations actives et une annulée pour Léa.</summary>
    public static readonly IReadOnlyList<string> ReservationsInitialesDeLea =
        ["germinal", "rouge-noir", "candide", "notre-dame", "bel-ami"];

    public const string ReservationAnnuleeDeLea = "bel-ami";
}
