# Réseau des médiathèques

Service Commandes et portail de réservation du réseau des médiathèques, en Clean Architecture (Domain, Application, Infrastructure), testable sans serveur ni base.

## Prérequis

- [SDK .NET 11](https://dotnet.microsoft.com/download/dotnet/11.0) (version 11.0.101 ou plus récente). Vérifier avec :

  ```
  dotnet --list-sdks
  ```

  Une ligne commençant par `11.0.` doit apparaître.
- Git.
- Pour le portail seulement (tests front et démo) : [Node.js](https://nodejs.org) 22.22.2 minimum, 26 LTS recommandée. Les versions impaires (23, 25) ne conviennent pas. Vérifier avec `node --version`. Les tests C# n'en ont pas besoin.
- Accès à internet au premier lancement (téléchargement des paquets NuGet et npm).

Aucun Docker, aucune base de données, aucun serveur à installer.

## Lancer les tests

Depuis la racine du dépôt :

```
dotnet test
```

Résultat attendu : `Réussite!` (ou `Passed!`), avec 0 échec.

## Tester le portail

Après le clone, installer une fois les paquets du portail, puis lancer ses tests (Vitest et Testing Library) et son lint (oxlint) :

```
cd src/Mediatheques.Web
npm ci
npm test
npm run lint
```

## Lancer la démo

Les paquets du portail doivent être installés (`npm ci`, voir plus haut).

**Dans VS Code** (extension C#) : onglet Run & Debug, configuration **Démo Médiathèques**, puis `F5`. L'Api démarre en debug, le portail tourne avec Vite (rechargement à chaud, appels `/api` relayés vers l'Api). Le navigateur s'ouvre sur http://localhost:5173 dès que l'Api écoute.

**En ligne de commande** : compiler le portail dans le `wwwroot` de l'Api, puis lancer l'Api et ouvrir http://localhost:5080.

```
cd src/Mediatheques.Web
npm run build
cd ../..
dotnet run --project src/Mediatheques.Api
```

Le portail a trois pages, ouvertes à tous. Réserver demande d'être connecté : en attendant l'authentification (séance du 18/01), on choisit un compte de démonstration, sans mot de passe. Léa a le profil étudiant (plafond de 5), Sam le profil enseignant (plafond de 10).

- **Accueil** (`/`) : recherche, idées d'auteurs, où en est l'usager, livres en rayon à sa médiathèque et médiathèques du réseau.
- **Catalogue** (`/catalogue?q=…`) : 52 livres réels, recherche pendant la saisie (la touche `/` amène dans le champ), réservation dans une fenêtre, retrait dans la médiathèque de l'usager ou ailleurs. Sans connexion, « Réserver » invite à se connecter puis reprend la réservation.
- **Mon espace** (`/mon-espace`) : réservations en cours et historique, annulation.

Une fois connecté, l'en-tête montre la médiathèque de l'usager (on en change d'un clic) et un menu pour se déconnecter.

Les couvertures viennent d'Open Library (Internet Archive), chargées par le navigateur : le dépôt ne contient aucune image. Sans réseau, chaque livre garde une couverture imprimée à son titre.

Au premier lancement, Léa a déjà 4 réservations actives et une annulée (slide 31).

Les données sont stockées dans `src/Mediatheques.Api/mediatheques.db` (fichier SQLite local, ignoré par Git). Supprimer ce fichier remet la démo à son état de départ.

## Publier

```
dotnet publish src/Mediatheques.Api -c Release -o publication
```

Le publish compile le portail (`npm ci` puis `npm run build`) et l'embarque dans `publication/wwwroot` : un seul dossier à déployer, lancé avec `dotnet Mediatheques.Api.dll`.

## Modules

| Module | Règles (Domain) | Cas d'usage (Application) |
|---|---|---|
| Commandes | au moins une ligne, chaque ligne avec un produit, une quantité d'au moins 1 et un prix positif, total calculé, statuts créée → payée → expédiée, annulation avant expédition | `CreerCommande`, `ConsulterCommande` |
| Réservations | plafond de 5 réservations actives (étudiant) ou 10 (enseignant), pas deux réservations actives du même livre, annulation d'une réservation active | `ListerUsagers`, `ListerMediatheques`, `RechercherLivres`, `ReserverLivre`, `ConsulterReservations`, `AnnulerReservation`, `ChoisirMediathequePreferee` |

## Organisation

Un monolithe modulaire (slide 39) : deux modules indépendants, un seul déploiement.

| Projet | Rôle | Dépend de |
|---|---|---|
| `src/Commandes.Domain` | Règles des commandes | rien |
| `src/Commandes.Application` | Cas d'usage, port du dépôt, DTO | Commandes.Domain |
| `src/Commandes.Infrastructure` | Dépôts en mémoire et SQLite | Commandes.Application, Commandes.Domain |
| `src/Reservations.Domain` | Règles des réservations (quota, doublon) | rien |
| `src/Reservations.Application` | Cas d'usage, ports (catalogue, usagers, dépôt), DTO | Reservations.Domain |
| `src/Reservations.Infrastructure` | Catalogue de démo en mémoire ; annuaire des usagers et dépôt de réservations, en mémoire et SQLite | Reservations.Application, Reservations.Domain |
| `src/Mediatheques.Api` | Racine de composition (`Program.cs`), routes, sert le portail compilé | tous |
| `src/Mediatheques.Web` | Portail React (TypeScript, Vite, shadcn/ui), client de l'API | l'API HTTP seulement |
| `tests/Commandes.Tests` | Tests du module Commandes | les projets Commandes |
| `tests/Reservations.Tests` | Tests du module Réservations | les projets Reservations |

Les dépendances pointent toujours vers le centre (Domain), et aucun module ne référence l'autre : seule l'Api les assemble.

## Stack technique

.NET 11, C#, xUnit v3 (Microsoft.Testing.Platform). Version du SDK fixée par `global.json`.

Portail : React 19, TypeScript, Vite, React Router, Tailwind CSS et composants shadcn/ui restylés aux couleurs du réseau. Polices Literata (titres) et Atkinson Hyperlegible Next (texte), embarquées avec le portail : rien n'est chargé depuis un service extérieur. Les composants sont écrits une fois et réutilisés (`src/Mediatheques.Web/src/components`), et tous les appels au serveur passent par un seul client typé (`src/api`).

Stockage : SQLite (Microsoft.Data.Sqlite + Dapper, SQL écrit à la main). SQLite est embarqué dans un paquet NuGet, rien à installer.
