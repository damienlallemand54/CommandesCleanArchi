using System.Text.Json.Serialization;
using Commandes.Application;
using Reservations.Application;
using Commandes.Infrastructure;
using Reservations.Infrastructure;

var builder = WebApplication.CreateBuilder(args);
builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));
var connexion = builder.Configuration.GetConnectionString("Mediatheques")!;

// Racine de composition (slide 28) : on choisit les adaptateurs ici, et nulle part ailleurs.

// Module Commandes
var depotCommandes = new DepotCommandesSqlite(connexion);
depotCommandes.InitialiserSchema();
var creerCommande = new CreerCommande(depotCommandes);
var consulterCommande = new ConsulterCommande(depotCommandes);

// Module Réservations
var catalogue = new CatalogueEnMemoire(ReseauDeDemo.Livres, ReseauDeDemo.Mediatheques);
var couvertures = new CouverturesOpenLibrary(ReseauDeDemo.IdentifiantsDeCouverture);
var annuaire = new AnnuaireUsagersSqlite(connexion);
annuaire.InitialiserSchema(ReseauDeDemo.Usagers);
var depotReservations = new DepotReservationsSqlite(connexion);
depotReservations.InitialiserSchema();

var listerUsagers = new ListerUsagers(annuaire);
var listerMediatheques = new ListerMediatheques(catalogue);
var rechercherLivres = new RechercherLivres(catalogue, couvertures);
var reserverLivre = new ReserverLivre(catalogue, annuaire, depotReservations);
var consulterReservations = new ConsulterReservations(catalogue, annuaire, depotReservations, couvertures);
var annulerReservation = new AnnulerReservation(depotReservations);
var choisirMediatheque = new ChoisirMediathequePreferee(catalogue, annuaire);

// Situation de départ de la démo (slide 31), posée par les cas d'usage eux-mêmes, donc soumise aux règles.
if (depotReservations.ListerPourUsager("lea").Count == 0)
{
    foreach (var livre in ReseauDeDemo.ReservationsInitialesDeLea)
    {
        var resultat = reserverLivre.Executer(new DemandeReservation("lea", livre, "tilleuls"));
        if (livre == ReseauDeDemo.ReservationAnnuleeDeLea) annulerReservation.Executer(resultat.Numero!.Value);
    }
}

var app = builder.Build();
app.UseDefaultFiles();
app.UseStaticFiles();

// Une route par cas d'usage, aucune règle ici : le Domain décide.

app.MapPost("/api/commandes", (DemandeCreationCommande demande) =>
{
    var resultat = creerCommande.Executer(demande);
    return resultat.Acceptee
        ? Results.Created($"/api/commandes/{resultat.Numero}", resultat)
        : Results.UnprocessableEntity(resultat);
});

app.MapGet("/api/commandes/{numero:guid}", (Guid numero) =>
    consulterCommande.Executer(numero) is { } commande ? Results.Ok(commande) : Results.NotFound());

app.MapGet("/api/usagers", () => listerUsagers.Executer());

app.MapGet("/api/mediatheques", () => listerMediatheques.Executer());

app.MapPut("/api/usagers/{id}/mediatheque-preferee", (string id, ChoixMediatheque choix) =>
    choisirMediatheque.Executer(id, choix.MediathequeId) switch
    {
        null => Results.NotFound(),
        { Accepte: true } resultat => Results.Ok(resultat),
        var resultat => Results.UnprocessableEntity(resultat),
    });

app.MapGet("/api/livres", (string? recherche) => rechercherLivres.Executer(recherche ?? ""));

app.MapGet("/api/usagers/{id}/reservations", (string id) =>
    consulterReservations.Executer(id) is { } vue ? Results.Ok(vue) : Results.NotFound());

app.MapPost("/api/reservations", (DemandeReservation demande) =>
{
    var resultat = reserverLivre.Executer(demande);
    return resultat.Acceptee
        ? Results.Created($"/api/reservations/{resultat.Numero}", resultat)
        : Results.UnprocessableEntity(resultat);
});

app.MapPost("/api/reservations/{numero:guid}/annulation", (Guid numero) =>
    annulerReservation.Executer(numero) switch
    {
        null => Results.NotFound(),
        { Acceptee: true } resultat => Results.Ok(resultat),
        var resultat => Results.UnprocessableEntity(resultat),
    });

// Le portail gère ses propres adresses (/catalogue, /mon-espace) : toute autre adresse lui est confiée,
// sauf sous /api, où une route inconnue reste une 404.
app.MapFallback("/api/{**reste}", () => Results.NotFound());
app.MapFallbackToFile("index.html");

app.Run();

/// <summary>Corps de la requête de changement de médiathèque préférée.</summary>
internal sealed record ChoixMediatheque(string MediathequeId);
