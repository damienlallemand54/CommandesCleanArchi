using System.Text.Json.Serialization;
using Commandes.Application;
using Commandes.Infrastructure;

var builder = WebApplication.CreateBuilder(args);
builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));

// Racine de composition (slide 28) : on choisit le dépôt ici, et nulle part ailleurs.
var depot = new DepotCommandesSqlite(builder.Configuration.GetConnectionString("Commandes")!);
depot.InitialiserSchema();
var creer = new CreerCommande(depot);
var consulter = new ConsulterCommande(depot);

var app = builder.Build();
app.UseDefaultFiles();
app.UseStaticFiles();

// Une route par cas d'usage, aucune règle ici : le Domain décide.
app.MapPost("/api/commandes", (DemandeCreationCommande demande) =>
{
    var resultat = creer.Executer(demande);
    return resultat.Acceptee
        ? Results.Created($"/api/commandes/{resultat.Numero}", resultat)
        : Results.UnprocessableEntity(resultat);
});

app.MapGet("/api/commandes/{numero:guid}", (Guid numero) =>
    consulter.Executer(numero) is { } commande ? Results.Ok(commande) : Results.NotFound());

app.Run();
