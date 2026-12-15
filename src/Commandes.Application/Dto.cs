using System;
using System.Collections.Generic;
using Commandes.Domain;

namespace Commandes.Application;

public sealed record LigneDto(string ProduitId, int Quantite, decimal PrixUnitaire);

public sealed record DemandeCreationCommande(IReadOnlyList<LigneDto> Lignes);

public sealed record ResultatCreationCommande(bool Acceptee, Guid? Numero, MotifRefus? Motif);

public sealed record CommandeDto(Guid Numero, IReadOnlyList<LigneDto> Lignes, decimal Total, StatutCommande Statut);
