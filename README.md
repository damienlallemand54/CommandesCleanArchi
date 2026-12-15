# Service Commandes

Service Commandes et portail de réservation du réseau des médiathèques, en Clean Architecture (Domain, Application, Infrastructure), testable sans serveur ni base.

## Prérequis

- [SDK .NET 11](https://dotnet.microsoft.com/download/dotnet/11.0) (version 11.0.101 ou plus récente). Vérifier avec :

  ```
  dotnet --list-sdks
  ```

  Une ligne commençant par `11.0.` doit apparaître.
- Git.
- Accès à internet au premier lancement (téléchargement des paquets NuGet).

Aucun Docker, aucune base de données, aucun serveur à installer.

## Lancer les tests

Depuis la racine du dépôt :

```
dotnet test
```

Résultat attendu : `Réussite!` (ou `Passed!`), avec 0 échec.

## Lancer la démo

```
dotnet run --project src/Commandes.Api
```

Puis ouvrir http://localhost:5080 : le portail de réservation du réseau des médiathèques. Choisir l'usager en haut à droite (Léa, profil étudiant, plafond de 5 ; Sam, profil enseignant, plafond de 10), chercher un livre par titre ou auteur, le réserver, suivre et annuler ses réservations. Au premier lancement, Léa a déjà 4 réservations actives et une annulée (slide 31).

Le formulaire du service Commandes reste disponible sur http://localhost:5080/commandes.html.

Ou dans VS Code (extension C#) : onglet Run & Debug, configuration **Démo Commandes**, puis `F5`. Le navigateur s'ouvre tout seul.

Les données sont stockées dans `src/Commandes.Api/commandes.db` (fichier SQLite local, ignoré par Git). Supprimer ce fichier remet la démo à son état de départ.

## Modules

| Module | Règles (Domain) | Cas d'usage (Application) |
|---|---|---|
| Commandes | au moins une ligne, total calculé, statuts créée → payée → expédiée, annulation avant expédition | `CreerCommande`, `ConsulterCommande` |
| Réservations (`Reservations/`) | plafond de 5 réservations actives (étudiant) ou 10 (enseignant), pas deux réservations actives du même livre, annulation d'une réservation active | `RechercherLivres`, `ReserverLivre`, `ConsulterReservations`, `AnnulerReservation` |

## Organisation

| Projet | Rôle | Dépend de |
|---|---|---|
| `src/Commandes.Domain` | Règles métier | rien |
| `src/Commandes.Application` | Cas d'usage, ports (interfaces de dépôt), DTO | Domain |
| `src/Commandes.Infrastructure` | Adaptateurs (implémentations des dépôts) | Application, Domain |
| `src/Commandes.Api` | Racine de composition (`Program.cs`) | tous |
| `tests/Commandes.Tests` | Tests xUnit v3 | Domain, Application, Infrastructure |

Les dépendances pointent toujours vers le centre (Domain).

## Stack technique

.NET 11, C#, xUnit v3 (Microsoft.Testing.Platform). Version du SDK fixée par `global.json`.

Stockage : SQLite (Microsoft.Data.Sqlite + Dapper, SQL écrit à la main). SQLite est embarqué dans un paquet NuGet, rien à installer.
