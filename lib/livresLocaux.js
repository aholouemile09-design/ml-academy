/**
 * Les livres personnels, gardés dans le navigateur (IndexedDB).
 *
 * Le fichier ne quitte jamais l'ordinateur : aucune route ne le reçoit, donc
 * aucun autre compte ne peut l'obtenir, et un livre acheté n'est pas rediffusé.
 * La clé contient l'identifiant du compte pour que deux comptes ouverts sur le
 * même navigateur ne voient pas les livres l'un de l'autre.
 */
const BASE = "codegraft-livres";
const MAGASIN = "livres";
export const TAILLE_MAX = 200 * 1024 * 1024;

function ouvrir() {
  return new Promise((ok, ko) => {
    const r = indexedDB.open(BASE, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(MAGASIN, { keyPath: ["compte", "id"] });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });
}

async function operation(mode, agir) {
  const base = await ouvrir();
  try {
    return await new Promise((ok, ko) => {
      const tx = base.transaction(MAGASIN, mode);
      const r = agir(tx.objectStore(MAGASIN));
      tx.oncomplete = () => ok(r.result);
      tx.onabort = tx.onerror = () => ko(tx.error);
    });
  } finally {
    base.close();
  }
}

const duCompte = (compte) => IDBKeyRange.bound([compte, ""], [compte, "\uffff"]);

/** Lève une Error au message affichable si le fichier n'est pas un PDF lisible. */
export async function ajouterLivre(compte, fichier) {
  if (!compte) throw new Error("Connecte-toi pour ajouter un livre.");
  if (fichier.size > TAILLE_MAX) throw new Error(`« ${fichier.name} » dépasse 200 Mo.`);
  // L'extension se renomme, les premiers octets non.
  if ((await fichier.slice(0, 5).text()) !== "%PDF-") throw new Error(`« ${fichier.name} » n'est pas un PDF.`);
  const livre = {
    compte,
    id: crypto.randomUUID(),
    titre: fichier.name.replace(/\.pdf$/i, ""),
    taille: fichier.size,
    ajoute: Date.now(),
    contenu: new Blob([fichier], { type: "application/pdf" }),
  };
  try {
    await operation("readwrite", (m) => m.put(livre));
  } catch (e) {
    throw new Error(
      e?.name === "QuotaExceededError"
        ? "Le navigateur n'a plus assez de place. Retire un livre, puis réessaie."
        : "Le navigateur a refusé d'enregistrer ce livre. En navigation privée, l'enregistrement est souvent bloqué."
    );
  }
  // Demande au navigateur de ne pas vider cet espace quand le disque se remplit.
  navigator.storage?.persist?.();
}

export async function listerLivres(compte) {
  const livres = await operation("readonly", (m) => m.getAll(duCompte(compte)));
  return livres
    .map(({ contenu, ...fiche }) => fiche)
    .sort((a, b) => a.titre.localeCompare(b.titre, "fr"));
}

/** undefined si le livre n'existe pas ou appartient à un autre compte. */
export const lireLivre = (compte, id) => operation("readonly", (m) => m.get([compte, id]));

export const retirerLivre = (compte, id) => operation("readwrite", (m) => m.delete([compte, id]));

export async function renommerLivre(compte, id, titre) {
  const livre = await lireLivre(compte, id);
  if (livre && titre.trim()) await operation("readwrite", (m) => m.put({ ...livre, titre: titre.trim().slice(0, 200) }));
}
