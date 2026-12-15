# Réseau des médiathèques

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

## Tester le portail

Les tests du portail (Vitest et Testing Library) se lancent à part, avec Node.js :

```
cd src/Mediatheques.Web
npm install
npm test
```

## Lancer la démo

La démo a besoin en plus de [Node.js](https://nodejs.org) (version 22 ou plus récente, vérifier avec `node --version`). Les tests C#, eux, n'en ont pas besoin. Après le clone, installer une fois les paquets du portail :

```
cd src/Mediatheques.Web
npm install
```

**Dans VS Code** (extension C#) : onglet Run & Debug, configuration **Démo Médiathèques**, puis `F5`. L'Api démarre en debug, le portail tourne avec Vite (rechargement à chaud, appels `/api` relayés vers l'Api) et le navigateur s'ouvre sur http://localhost:5173.

**En ligne de commande** : compiler le portail dans le `wwwroot` de l'Api, puis lancer l'Api et ouvrir http://localhost:5080.

```
cd src/Mediatheques.Web
npm run build
cd ../..
dotnet run --project src/Mediatheques.Api
```

Sur le portail : choisir l'usager en haut à droite (Léa, profil étudiant, plafond de 5 ; Sam, profil enseignant, plafond de 10) et sa médiathèque préférée, chercher un livre par titre ou auteur, le réserver (retrait dans la médiathèque préférée, modifiable pour chaque réservation), suivre et annuler ses réservations. Au premier lancement, Léa a déjà 4 réservations actives et une annulée (slide 31).

Les données sont stockées dans `src/Mediatheques.Api/mediatheques.db` (fichier SQLite local, ignoré par Git). Supprimer ce fichier remet la démo à son état de départ.

## Publier

```
dotnet publish src/Mediatheques.Api -c Release -o publication
```

Le publish compile le portail (`npm ci` puis `npm run build`) et l'embarque dans `publication/wwwroot` : un seul dossier à déployer, lancé avec `dotnet Mediatheques.Api.dll`.

## Modules

| Module | Règles (Domain) | Cas d'usage (Application) |
|---|---|---|
| Commandes | au moins une ligne, total calculé, statuts créée → payée → expédiée, annulation avant expédition | `CreerCommande`, `ConsulterCommande` |
| Réservations | plafond de 5 réservations actives (étudiant) ou 10 (enseignant), pas deux réservations actives du même livre, annulation d'une réservation active | `RechercherLivres`, `ReserverLivre`, `ConsulterReservations`, `AnnulerReservation`, `ChoisirMediathequePreferee` |

## Organisation

Un monolithe modulaire (slide 39) : deux modules indépendants, un seul déploiement.

| Projet | Rôle | Dépend de |
|---|---|---|
| `src/Commandes.Domain` | Règles des commandes | rien |
| `src/Commandes.Application` | Cas d'usage, port du dépôt, DTO | Commandes.Domain |
| `src/Commandes.Infrastructure` | Dépôts en mémoire et SQLite | Commandes.Application, Commandes.Domain |
| `src/Reservations.Domain` | Règles des réservations (quota, doublon) | rien |
| `src/Reservations.Application` | Cas d'usage, ports (catalogue, usagers, dépôt), DTO | Reservations.Domain |
| `src/Reservations.Infrastructure` | Catalogue de démo, annuaire des usagers et dépôt de réservations, en mémoire et SQLite | Reservations.Application, Reservations.Domain |
| `src/Mediatheques.Api` | Racine de composition (`Program.cs`), routes, sert le portail compilé | tous |
| `src/Mediatheques.Web` | Portail React (TypeScript, Vite, shadcn/ui), client de l'API | l'API HTTP seulement |
| `tests/Commandes.Tests` | Tests du module Commandes | les projets Commandes |
| `tests/Reservations.Tests` | Tests du module Réservations | les projets Reservations |

Les dépendances pointent toujours vers le centre (Domain), et aucun module ne référence l'autre : seule l'Api les assemble.

## Stack technique

.NET 11, C#, xUnit v3 (Microsoft.Testing.Platform). Version du SDK fixée par `global.json`.

Portail : React 19, TypeScript, Vite, Tailwind CSS et composants shadcn/ui restylés aux couleurs du réseau. Les composants sont écrits une fois et réutilisés (`src/Mediatheques.Web/src/components`), et tous les appels au serveur passent par un seul client typé (`src/api`).

Stockage : SQLite (Microsoft.Data.Sqlite + Dapper, SQL écrit à la main). SQLite est embarqué dans un paquet NuGet, rien à installer.
