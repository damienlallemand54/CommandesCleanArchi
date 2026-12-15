using Reservations.Domain;

namespace Reservations.Infrastructure;

/// <summary>
/// Jeu de données de démonstration : les neuf médiathèques du réseau (slide 3), un catalogue de livres réels
/// (chacun avec l'ISBN d'une édition française vérifiée sur Open Library),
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
        new("etranger",          "L'Étranger", "Albert Camus", "gare", "9782070360024"),
        new("peste",             "La Peste", "Albert Camus", "campus", "9782070360420"),
        new("miserables",        "Les Misérables", "Victor Hugo", "centre", "9782070102648"),
        new("notre-dame",        "Notre-Dame de Paris", "Victor Hugo", "rives", "9791041415311"),
        new("germinal",          "Germinal", "Émile Zola", "tilleuls", "9782253004226"),
        new("assommoir",         "L'Assommoir", "Émile Zola", "canal", "9782266082631"),
        new("bel-ami",           "Bel-Ami", "Guy de Maupassant", "gare", "9791041410736"),
        new("candide",           "Candide", "Voltaire", "colline", "9798756217643"),
        new("rouge-noir",        "Le Rouge et le Noir", "Stendhal", "moulins", "9782266082709"),
        new("petit-prince",      "Le Petit Prince", "Antoine de Saint-Exupéry", "centre", "9782075155540"),
        new("comte",             "Le Comte de Monte-Cristo", "Alexandre Dumas", "rives", "9782080720863"),
        new("mousquetaires",     "Les Trois Mousquetaires", "Alexandre Dumas", "campus", "9782757899571"),
        new("fleurs-mal",        "Les Fleurs du mal", "Charles Baudelaire", "canal", "9782010190810"),
        new("vingt-mille",       "Vingt Mille Lieues sous les mers", "Jules Verne", "tilleuls", "9782266091770"),
        new("tour-monde",        "Le Tour du monde en quatre-vingts jours", "Jules Verne", "colline", "9782761334938"),
        new("liaisons",          "Les Liaisons dangereuses", "Choderlos de Laclos", "moulins", "9791041413584"),
        new("ecume",             "L'Écume des jours", "Boris Vian", "parc", "9782264009326"),
        new("condition-humaine", "La Condition humaine", "André Malraux", "parc", "9782070241316"),
        new("bonjour-tristesse", "Bonjour tristesse", "Françoise Sagan", "tilleuls", "9782266010740"),
        new("nausee",            "La Nausée", "Jean-Paul Sartre", "gare", "9782070257539"),
        new("grand-meaulnes",    "Le Grand Meaulnes", "Alain-Fournier", "rives", "9782070500789"),
        new("therese",           "Thérèse Desqueyroux", "François Mauriac", "centre", "9782253004219"),
        new("zazie",             "Zazie dans le métro", "Raymond Queneau", "parc", "9782070393633"),
        new("cyrano",            "Cyrano de Bergerac", "Edmond Rostand", "moulins", "9782070653683"),
        new("malade-imaginaire", "Le Malade imaginaire", "Molière", "colline", "9782072900129"),
        new("hadrien",           "Mémoires d'Hadrien", "Marguerite Yourcenar", "canal", "9782070402670"),
        new("vie-devant-soi",    "La Vie devant soi", "Romain Gary", "campus", "9782070420315"),
        new("desert",            "Désert", "J. M. G. Le Clézio", "tilleuls", "9782070376704"),
        new("petit-nicolas",     "Le Petit Nicolas", "René Goscinny", "gare", "9782075132930"),
        new("annees",            "Les Années", "Annie Ernaux", "rives", "9782070779222"),
        new("place",             "La Place", "Annie Ernaux", "centre", "9782070700486"),
        new("chanson-douce",     "Chanson douce", "Leïla Slimani", "parc", "9782070196678"),
        new("harry-quebert",     "La Vérité sur l'affaire Harry Quebert", "Joël Dicker", "moulins", "9782877068635"),
        new("petit-pays",        "Petit Pays", "Gaël Faye", "colline", "9782246857334"),
        new("stupeur",           "Stupeur et Tremblements", "Amélie Nothomb", "canal", "9782253150718"),
        new("herisson",          "L'Élégance du hérisson", "Muriel Barbery", "campus", "9782070780938"),
        new("au-revoir",         "Au revoir là-haut", "Pierre Lemaitre", "tilleuls", "9782226249678"),
        new("rien-ne-s-oppose",  "Rien ne s'oppose à la nuit", "Delphine de Vigan", "gare", "9782709635790"),
        new("tresse",            "La Tresse", "Laetitia Colombani", "rives", "9782246813880"),
        new("anomalie",          "L'Anomalie", "Hervé Le Tellier", "centre", "9782072965821"),
        new("forets-siberie",    "Dans les forêts de Sibérie", "Sylvain Tesson", "parc", "9782070129256"),
        new("kiffe",             "Kiffe kiffe demain", "Faïza Guène", "moulins", "9780785990239"),
        new("meursault",         "Meursault, contre-enquête", "Kamel Daoud", "colline", "9782330064488"),
        new("persepolis",        "Persepolis", "Marjane Satrapi", "canal", "9782844146762"),
        new("deuxieme-sexe",     "Le Deuxième Sexe", "Simone de Beauvoir", "campus", "9782070351534"),
        new("horla",             "Le Horla", "Guy de Maupassant", "tilleuls", "9782910233266"),
        new("contemplations",    "Les Contemplations", "Victor Hugo", "gare", "9782080708434"),
        new("proces-verbal",     "Le Procès-verbal", "J. M. G. Le Clézio", "rives", "9782070238217"),
        new("ensemble",          "Ensemble, c'est tout", "Anna Gavalda", "centre", "9782842630850"),
        new("voyage-centre",     "Voyage au centre de la Terre", "Jules Verne", "parc", "9782266091619"),
        new("fin-eddy",          "En finir avec Eddy Bellegueule", "Édouard Louis", "moulins", "9782021117707"),
        new("gratitudes",        "Les Gratitudes", "Delphine de Vigan", "colline", "9782709663960"),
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

    /// <summary>
    /// Identifiant Open Library de la couverture de chaque édition, par ISBN. Les images restent chez Open Library :
    /// le dépôt n'en contient aucune.
    /// </summary>
    public static readonly IReadOnlyDictionary<string, long> IdentifiantsDeCouverture =
        new Dictionary<string, long>
        {
            ["9782070360024"] = 15166217,
            ["9782070360420"] = 14831798,
            ["9782070102648"] = 15253779,
            ["9791041415311"] = 15166250,
            ["9782253004226"] = 976562,
            ["9782266082631"] = 3107139,
            ["9791041410736"] = 15166253,
            ["9798756217643"] = 13441182,
            ["9782266082709"] = 979867,
            ["9782075155540"] = 15133832,
            ["9782080720863"] = 3080801,
            ["9782757899571"] = 15166255,
            ["9782010190810"] = 2132129,
            ["9782266091770"] = 979999,
            ["9782761334938"] = 12172513,
            ["9791041413584"] = 15166254,
            ["9782264009326"] = 15255290,
            ["9782070241316"] = 15215105,
            ["9782266010740"] = 13215738,
            ["9782070257539"] = 966110,
            ["9782070500789"] = 10395250,
            ["9782253004219"] = 976560,
            ["9782070393633"] = 968185,
            ["9782070653683"] = 10388403,
            ["9782072900129"] = 14369858,
            ["9782070402670"] = 12458867,
            ["9782070420315"] = 10374575,
            ["9782070376704"] = 967683,
            ["9782075132930"] = 13869725,
            ["9782070779222"] = 13716890,
            ["9782070700486"] = 10378291,
            ["9782070196678"] = 13099687,
            ["9782877068635"] = 15264036,
            ["9782246857334"] = 12967206,
            ["9782253150718"] = 15106101,
            ["9782070780938"] = 10537618,
            ["9782226249678"] = 8376020,
            ["9782709635790"] = 13078969,
            ["9782246813880"] = 15163605,
            ["9782072965821"] = 12947545,
            ["9782070129256"] = 7110694,
            ["9780785990239"] = 13339233,
            ["9782330064488"] = 15152553,
            ["9782844146762"] = 12909206,
            ["9782070351534"] = 14110209,
            ["9782910233266"] = 12728647,
            ["9782080708434"] = 971452,
            ["9782070238217"] = 966087,
            ["9782842630850"] = 6992110,
            ["9782266091619"] = 979994,
            ["9782021117707"] = 13245430,
            ["9782709663960"] = 10839775,
        };
}
