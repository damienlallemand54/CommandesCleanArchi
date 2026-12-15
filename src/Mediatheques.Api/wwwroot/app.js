// Portail de réservation de Léa.
// Présentation uniquement : le plafond, les refus et les statuts viennent du serveur.
//
// Contrat du serveur (module Réservations)
//   GET  /api/usagers                                → [{ id, nom, profil, mediathequePrefereeId }]
//   PUT  /api/usagers/{id}/mediatheque-preferee      { mediathequeId } → 200 | 404 | 422 { motif }
//   GET  /api/mediatheques                           → [{ id, nom }]
//   GET  /api/livres?recherche=texte                 → [{ id, titre, auteur, mediatheque: { id, nom } }]
//   GET  /api/usagers/{id}/reservations              → { actives, plafond, reservations: [{ numero, livre: { titre, auteur }, retrait: { nom }, statut }] }
//   POST /api/reservations                           { usagerId, livreId, mediathequeRetraitId? }
//                                                    → 201 { acceptee: true, numero } | 422 { acceptee: false, motif }
//                                                    (sans mediathequeRetraitId : retrait dans la médiathèque préférée)
//   POST /api/reservations/{numero}/annulation       → 200 | 422 { motif }

const PROFILS = { Etudiant: "profil étudiant", Enseignant: "profil enseignant" };
const STATUTS = { Active: "Active", Retiree: "Retirée", Annulee: "Annulée" };

const MOTIFS = {
  PlafondAtteint: (plafond) => `Vous avez déjà ${plafond} réservations actives, le maximum pour votre profil`,
  DejaReservee: () => "Vous avez déjà une réservation active pour ce livre",
  LivreInconnu: () => "Ce livre n'est plus proposé à la réservation",
  MediathequeInconnue: () => "Cette médiathèque de retrait n'existe pas",
  AnnulationImpossible: () => "Cette réservation ne peut plus être annulée",
};

const $ = (id) => document.getElementById(id);
const etat = { usagers: [], mediatheques: [], plafond: 0 };

const usagerCourant = () => etat.usagers.find((u) => u.id === $("usager").value);

function afficherMessage(element, texte, type = "") {
  element.textContent = texte;
  element.className = `message ${type}`;
}

function texteMotif(motif) {
  return (MOTIFS[motif] ?? (() => "La demande a été refusée"))(etat.plafond);
}

async function lireJson(url, options) {
  const reponse = await fetch(url, options);
  const corps = reponse.status === 204 ? null : await reponse.json().catch(() => null);
  return { ok: reponse.ok, statut: reponse.status, corps };
}

// Mes réservations

async function chargerReservations() {
  const usager = usagerCourant();
  if (!usager) return;

  const { ok, corps } = await lireJson(`/api/usagers/${usager.id}/reservations`);
  if (!ok) {
    afficherMessage($("message-reservations"), "Impossible de charger vos réservations", "erreur");
    return;
  }

  etat.plafond = corps.plafond;
  const fort = document.createElement("strong");
  fort.textContent = `${corps.actives} sur ${corps.plafond}`;
  $("jauge-texte").replaceChildren(fort, " réservations actives");
  $("jauge-remplie").style.width = `${Math.min(100, (corps.actives / corps.plafond) * 100)}%`;
  $("jauge-remplie").classList.toggle("pleine", corps.actives >= corps.plafond);

  const liste = $("reservations");
  if (!corps.reservations.length) {
    const vide = document.createElement("li");
    vide.className = "vide";
    vide.textContent = "Aucune réservation pour le moment";
    liste.replaceChildren(vide);
    return;
  }

  liste.replaceChildren(...corps.reservations.map(creerReservation));
}

function creerReservation(r) {
  const li = $("modele-reservation").content.firstElementChild.cloneNode(true);
  li.querySelector(".reservation-titre").textContent = r.livre.titre;
  li.querySelector(".reservation-retrait").textContent = `Retrait : ${r.retrait.nom}`;

  const badge = li.querySelector(".badge");
  badge.textContent = STATUTS[r.statut] ?? r.statut;
  badge.dataset.statut = r.statut;

  const annuler = li.querySelector(".annuler");
  annuler.hidden = r.statut !== "Active";
  annuler.addEventListener("click", async () => {
    annuler.disabled = true;
    const { ok, corps } = await lireJson(`/api/reservations/${r.numero}/annulation`, { method: "POST" });
    afficherMessage(
      $("message-reservations"),
      ok ? `Réservation de « ${r.livre.titre} » annulée` : texteMotif(corps?.motif),
      ok ? "ok" : "erreur",
    );
    await chargerReservations();
  });

  return li;
}

// Recherche et réservation

async function rechercher(texte) {
  const { ok, corps } = await lireJson(`/api/livres?recherche=${encodeURIComponent(texte)}`);
  if (!ok) {
    afficherMessage($("message-recherche"), "La recherche n'a pas abouti, réessayez dans un instant", "erreur");
    return;
  }

  afficherMessage($("message-recherche"), corps.length ? "" : "Aucun livre ne correspond à cette recherche");
  $("resume").textContent = texte
    ? `${corps.length} livre${corps.length > 1 ? "s" : ""} pour « ${texte} »`
    : `${corps.length} livres dans le réseau`;

  $("livres").replaceChildren(...corps.map(creerLivre));
}

function creerLivre(livre) {
  const li = $("modele-livre").content.firstElementChild.cloneNode(true);
  li.querySelector(".livre-titre").textContent = livre.titre;
  li.querySelector(".livre-auteur").textContent = livre.auteur;
  li.querySelector(".livre-lieu").textContent = `En rayon : ${livre.mediatheque.nom}`;

  const bouton = li.querySelector(".reserver");
  const choix = li.querySelector(".reservation-choix");
  const resume = li.querySelector(".retrait-resume");
  const autreLieu = li.querySelector(".retrait-choix");
  const retrait = li.querySelector(".retrait");
  const message = choix.querySelector(".message");

  const ouvrir = (ouvert) => {
    const prefere = usagerCourant()?.mediathequePrefereeId;
    retrait.replaceChildren(...etat.mediatheques.map((m) => new Option(m.nom, m.id, false, m.id === prefere)));
    li.querySelector(".retrait-nom").textContent = nomMediatheque(prefere);
    resume.hidden = false;
    autreLieu.hidden = true;

    choix.hidden = !ouvert;
    bouton.hidden = ouvert;
    li.classList.toggle("ouvert", ouvert);
    afficherMessage(message, "");
  };

  bouton.addEventListener("click", () => ouvrir(true));
  li.querySelector(".renoncer").addEventListener("click", () => ouvrir(false));
  li.querySelector(".changer").addEventListener("click", () => {
    resume.hidden = true;
    autreLieu.hidden = false;
    retrait.focus();
  });

  choix.addEventListener("submit", async (evenement) => {
    evenement.preventDefault();
    const { ok, corps } = await lireJson("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usagerId: usagerCourant().id, livreId: livre.id, mediathequeRetraitId: retrait.value }),
    });

    if (!ok || !corps?.acceptee) {
      afficherMessage(message, texteMotif(corps?.motif), "erreur");
      return;
    }

    ouvrir(false);
    const lieu = retrait.selectedOptions[0].text;
    afficherMessage($("message-reservations"), `« ${livre.titre} » est réservé, à retirer à ${lieu}`, "ok");
    await chargerReservations();
  });

  return li;
}

// Ma médiathèque

const nomMediatheque = (id) => etat.mediatheques.find((m) => m.id === id)?.nom ?? "";

function afficherPreference() {
  const usager = usagerCourant();
  if (!usager) return;
  $("ma-mediatheque").replaceChildren(
    ...etat.mediatheques.map((m) => new Option(m.nom, m.id, false, m.id === usager.mediathequePrefereeId)),
  );
  afficherMessage($("message-preference"), "");
}

$("ma-mediatheque").addEventListener("change", async () => {
  const usager = usagerCourant();
  const mediathequeId = $("ma-mediatheque").value;
  const { ok, corps } = await lireJson(`/api/usagers/${usager.id}/mediatheque-preferee`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mediathequeId }),
  });

  if (!ok) {
    afficherMessage($("message-preference"), texteMotif(corps?.motif), "erreur");
    $("ma-mediatheque").value = usager.mediathequePrefereeId;
    return;
  }

  usager.mediathequePrefereeId = mediathequeId;
  afficherMessage($("message-preference"), "Vos prochains livres vous attendront ici", "ok");
});

// Démarrage

async function demarrer() {
  try {
    const [usagers, mediatheques] = await Promise.all([lireJson("/api/usagers"), lireJson("/api/mediatheques")]);
    if (!usagers.ok || !mediatheques.ok) throw new Error();

    etat.usagers = usagers.corps;
    etat.mediatheques = mediatheques.corps;
  } catch {
    afficherMessage($("message-recherche"), "Le service ne répond pas, réessayez dans un instant", "erreur");
    return;
  }

  $("usager").replaceChildren(
    ...etat.usagers.map((u) => new Option(`${u.nom}, ${PROFILS[u.profil] ?? u.profil}`, u.id)),
  );
  const memorise = localStorage.getItem("usager");
  if (etat.usagers.some((u) => u.id === memorise)) $("usager").value = memorise;

  afficherPreference();
  await Promise.all([chargerReservations(), rechercher("")]);
}

$("usager").addEventListener("change", async () => {
  localStorage.setItem("usager", $("usager").value);
  afficherMessage($("message-reservations"), "");
  afficherPreference();
  await Promise.all([chargerReservations(), rechercher($("recherche").value.trim())]);
});

$("form-recherche").addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  rechercher($("recherche").value.trim());
});

demarrer();
