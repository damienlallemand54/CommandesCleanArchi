// Présentation uniquement : la page envoie la saisie et affiche ce que le serveur répond.
// Aucune règle métier ici, le total vient du serveur.

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

const ETAPES = ["Creee", "Payee", "Expediee"];

const MOTIFS = {
  AucuneLigne: "Ajoutez au moins un livre",
  ProduitManquant: "Indiquez le titre ou l'ISBN de chaque livre",
  QuantiteInvalide: "Commandez au moins un exemplaire par livre",
  PrixInvalide: "Le prix unitaire doit être supérieur à 0 €",
};

const $ = (id) => document.getElementById(id);
const lignes = $("lignes");
const modeleLigne = $("modele-ligne");

function ajouterLigne() {
  const ligne = modeleLigne.content.firstElementChild.cloneNode(true);
  ligne.querySelector(".retirer").addEventListener("click", () => {
    ligne.remove();
    if (!lignes.children.length) ajouterLigne();
  });
  lignes.append(ligne);
  return ligne;
}

function lireLignes() {
  return [...lignes.children].map((ligne) => ({
    produitId: ligne.querySelector(".livre").value.trim(),
    quantite: Number.parseInt(ligne.querySelector(".exemplaires").value, 10) || 0,
    prixUnitaire: Number.parseFloat(ligne.querySelector(".prix").value) || 0,
  }));
}

function afficherMessage(element, texte, type = "") {
  element.textContent = texte;
  element.className = `message ${type}`;
}

function afficherEtapes(statut) {
  const annulee = statut === "Annulee";
  const rang = ETAPES.indexOf(statut);

  $("bon-etapes").classList.toggle("inactive", annulee);
  $("bon-annulee").hidden = !annulee;

  for (const etape of $("bon-etapes").children) {
    const position = ETAPES.indexOf(etape.dataset.statut);
    etape.classList.toggle("faite", !annulee && position <= rang);
    etape.classList.toggle("actuelle", !annulee && position === rang);
  }
}

let numeroAffiche = "";

function afficherBon(commande) {
  numeroAffiche = commande.numero;
  $("bon-numero").textContent = `N° ${commande.numero}`;
  $("bon-total").textContent = euros.format(commande.total);
  afficherEtapes(commande.statut);

  $("bon-livres").replaceChildren(
    ...commande.lignes.map((l) => {
      const li = document.createElement("li");
      const titre = document.createElement("span");
      const detail = document.createElement("span");
      titre.className = "titre";
      titre.textContent = l.produitId;
      detail.className = "detail chiffres";
      detail.textContent = `${l.quantite} × ${euros.format(l.prixUnitaire)}`;
      li.append(titre, detail);
      return li;
    }),
  );

  $("bon").hidden = false;
}

async function suivre(numero) {
  const message = $("message-suivre");
  try {
    const reponse = await fetch(`/api/commandes/${encodeURIComponent(numero)}`);
    if (!reponse.ok) {
      $("bon").hidden = true;
      afficherMessage(message, "Aucune commande ne porte ce numéro", "erreur");
      return;
    }
    afficherBon(await reponse.json());
    afficherMessage(message, "");
    history.replaceState(null, "", `?commande=${numero}`);
  } catch {
    afficherMessage(message, "Le service ne répond pas, réessayez dans un instant", "erreur");
  }
}

$("ajouter").addEventListener("click", () => ajouterLigne().querySelector(".livre").focus());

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
      afficherMessage(message, MOTIFS[resultat.motif] ?? "La commande a été refusée", "erreur");
      return;
    }

    afficherMessage(message, "Commande enregistrée", "ok");
    lignes.replaceChildren();
    ajouterLigne();
    $("numero").value = resultat.numero;
    await suivre(resultat.numero);
  } catch {
    afficherMessage(message, "Le service ne répond pas, réessayez dans un instant", "erreur");
  }
});

$("form-suivre").addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  const numero = $("numero").value.trim();
  if (numero) suivre(numero);
});

$("copier").addEventListener("click", async () => {
  await navigator.clipboard.writeText(numeroAffiche);
  $("copier").textContent = "Numéro copié";
  setTimeout(() => ($("copier").textContent = "Copier le numéro"), 1500);
});

ajouterLigne();

const commandeDansLien = new URLSearchParams(location.search).get("commande");
if (commandeDansLien) {
  $("numero").value = commandeDansLien;
  suivre(commandeDansLien);
}
