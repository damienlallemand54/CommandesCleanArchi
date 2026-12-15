# Service Commandes

Cœur d'un service de commandes en Clean Architecture (Domain, Application, Infrastructure), testable sans serveur ni base.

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

## Lancer le formulaire de démo

```
dotnet run --project src/Commandes.Api
```

Puis ouvrir http://localhost:5080 : créer une commande, puis la consulter par son numéro.

Ou dans VS Code (extension C#) : onglet Run & Debug, configuration **Démo Commandes**, puis `F5`. Le navigateur s'ouvre tout seul.

Les commandes sont stockées dans `src/Commandes.Api/commandes.db` (fichier SQLite local, ignoré par Git).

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
