// Présentation uniquement : la page envoie la saisie et affiche ce que le serveur répond.
// Aucune règle métier ici, même le total vient du serveur.

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

const STATUTS = { Creee: "Créée", Payee: "Payée", Expediee: "Expédiée", Annulee: "Annulée" };

const MOTIFS = {
  AucuneLigne: "Ajoutez au moins une ligne",
  ProduitManquant: "Chaque ligne doit avoir un produit",
  QuantiteInvalide: "La quantité doit valoir au moins 1",
  PrixInvalide: "Le prix unitaire doit être supérieur à 0",
};

const $ = (id) => document.getElementById(id);
const corpsLignes = $("lignes");
const modeleLigne = $("modele-ligne");

function ajouterLigne() {
  const ligne = modeleLigne.content.firstElementChild.cloneNode(true);
  ligne.querySelector(".retirer").addEventListener("click", () => ligne.remove());
  corpsLignes.append(ligne);
  ligne.querySelector(".produit").focus();
}

function lireLignes() {
  return [...corpsLignes.rows].map((tr) => ({
    produitId: tr.querySelector(".produit").value.trim(),
    quantite: Number.parseInt(tr.querySelector(".quantite").value, 10) || 0,
    prixUnitaire: Number.parseFloat(tr.querySelector(".prix").value) || 0,
  }));
}

function afficherMessage(element, texte, type) {
  element.textContent = texte;
  element.className = `message ${type ?? ""}`;
}

function afficherTicket(commande) {
  $("ticket-statut").textContent = STATUTS[commande.statut] ?? commande.statut;
  $("ticket-numero").textContent = commande.numero;
  $("ticket-total").textContent = euros.format(commande.total);

  const liste = $("ticket-lignes");
  liste.replaceChildren(
    ...commande.lignes.map((l) => {
      const li = document.createElement("li");
      const produit = document.createElement("span");
      const detail = document.createElement("span");
      produit.textContent = l.produitId;
      detail.className = "mono";
      detail.textContent = `${l.quantite} × ${euros.format(l.prixUnitaire)}`;
      li.append(produit, detail);
      return li;
    }),
  );

  $("ticket").hidden = false;
}

async function consulter(numero) {
  const message = $("message-consulter");
  try {
    const reponse = await fetch(`/api/commandes/${encodeURIComponent(numero)}`);
    if (reponse.status === 404) {
      $("ticket").hidden = true;
      afficherMessage(message, "Aucune commande avec ce numéro", "erreur");
      return;
    }
    afficherTicket(await reponse.json());
    afficherMessage(message, "");
  } catch {
    afficherMessage(message, "Serveur injoignable", "erreur");
  }
}

$("ajouter").addEventListener("click", ajouterLigne);

$("form-creer").addEventListener("submit", async (evenement) => {
  evenement.preventDefault();
  const message = $("message-creer");

  try {
    const reponse = await fetch("/api/commandes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lignes: lireLignes() }),
    });
    const resultat = await reponse.json();

    if (!resultat.acceptee) {
      afficherMessage(message, MOTIFS[resultat.motif] ?? "Commande refusée", "erreur");
      return;
    }

    afficherMessage(message, "Commande créée", "ok");
    corpsLignes.replaceChildren();
    ajouterLigne();
    $("numero").value = resultat.numero;
    await consulter(resultat.numero);
  } catch {
    afficherMessage(message, "Serveur injoignable", "erreur");
  }
});

$("form-consulter").addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  const numero = $("numero").value.trim();
  if (numero) consulter(numero);
});

$("copier").addEventListener("click", async () => {
  await navigator.clipboard.writeText($("ticket-numero").textContent);
  $("copier").textContent = "Numéro copié";
  setTimeout(() => ($("copier").textContent = "Copier le numéro"), 1500);
});

ajouterLigne();
