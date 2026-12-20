/**
 * Les actualités du jour, lues dans les flux publics de sources choisies.
 *
 * Tout ce qui vient d'un flux est traité comme du texte étranger : on n'en
 * garde que le titre, la date et un lien https. Aucun balisage n'est conservé,
 * et React échappe le reste à l'affichage.
 */
const JOUR = 86400;
const AGE_MAX = 60 * JOUR * 1000;
const PAR_DOMAINE = 3;

export const SOURCES = [
  { domaine: "Machine learning", nom: "Le Monde Informatique", langue: "fr", url: "https://www.lemondeinformatique.fr/flux-rss/thematique/intelligence-artificielle/rss.xml" },
  { domaine: "Machine learning", nom: "ActuIA", langue: "fr", url: "https://www.actuia.com/feed/" },
  { domaine: "Machine learning", nom: "Hugging Face", langue: "en", url: "https://huggingface.co/blog/feed.xml" },
  { domaine: "Développement web", nom: "Alsacréations", langue: "fr", url: "https://www.alsacreations.com/rss/actualites.xml" },
  { domaine: "Développement web", nom: "Next.js", langue: "en", url: "https://nextjs.org/feed.xml" },
  { domaine: "Développement web", nom: "web.dev", langue: "en", url: "https://web.dev/static/blog/feed.xml" },
  { domaine: "Gestion de projet", nom: "Blog gestion de projet", langue: "fr", url: "https://blog-gestion-de-projet.com/feed/" },
  { domaine: "Gestion de projet", nom: "Mountain Goat Software", langue: "en", url: "https://www.mountaingoatsoftware.com/blog/rss" },
];

const ENTITES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", laquo: "«", raquo: "»", hellip: "…", ndash: "–", mdash: "—", eacute: "é", egrave: "è", agrave: "à", ccedil: "ç", ecirc: "ê" };

function caractere(code) {
  return code > 31 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : "";
}

function texte(brut = "") {
  const decoder = (s) =>
    s
      .replace(/&#x([0-9a-f]{1,6});/gi, (_, h) => caractere(parseInt(h, 16)))
      .replace(/&#(\d{1,7});/g, (_, n) => caractere(Number(n)))
      .replace(/&([a-z]+);/gi, (tout, nom) => ENTITES[nom.toLowerCase()] ?? tout);
  // Deux décodages : beaucoup de flux échappent le titre, puis l'ensemble.
  return decoder(decoder(brut.replace(/<!\[CDATA\[|\]\]>/g, "")))
    .replace(/<[^>]*>/g, "")
    // Le site n'emploie pas de tiret cadratin.
    .replace(/\s*—\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

function lienSur(brut) {
  try {
    const url = new URL(texte(brut));
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

/** Les articles valides d'un flux RSS ou Atom ; les éléments mal formés sont ignorés. */
export function lireFlux(xml, maintenant = Date.now()) {
  if (typeof xml !== "string" || xml.length > 3_000_000) return [];
  const articles = [];
  for (const [, element] of xml.matchAll(/<(?:item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/(?:item|entry)>/g)) {
    const balise = (nom) => element.match(new RegExp(`<${nom}(?:\\s[^>]*)?>([\\s\\S]*?)</${nom}>`))?.[1];
    const titre = texte(balise("title"));
    const lien = lienSur(balise("link") || element.match(/<link\b[^>]*\bhref=["']([^"']+)["']/)?.[1] || "");
    const date = Date.parse(texte(balise("pubDate") ?? balise("published") ?? balise("updated") ?? balise("dc:date")));
    if (!titre || !lien || !(date <= maintenant + JOUR * 1000 && date >= maintenant - AGE_MAX)) continue;
    articles.push({ titre: titre.length > 140 ? `${titre.slice(0, 139).trimEnd()}…` : titre, lien, date });
  }
  return articles.sort((a, b) => b.date - a.date);
}

/**
 * Trois articles par domaine. Chaque source passe à son tour, pour qu'un flux
 * très actif n'occupe pas toute la place. Une source en panne est ignorée.
 */
export async function actualitesDuJour() {
  const flux = await Promise.all(
    SOURCES.map(async ({ url, ...source }) => {
      try {
        const r = await fetch(url, { next: { revalidate: JOUR }, signal: AbortSignal.timeout(8000) });
        if (!r.ok) return [];
        return lireFlux(await r.text()).slice(0, PAR_DOMAINE).map((a, rang) => ({ ...a, ...source, rang }));
      } catch {
        return [];
      }
    })
  );
  const articles = flux.flat().sort((a, b) => a.rang - b.rang || b.date - a.date);
  const domaines = [...new Set(SOURCES.map((s) => s.domaine))].map((d) => articles.filter((a) => a.domaine === d).slice(0, PAR_DOMAINE));
  return Array.from({ length: PAR_DOMAINE }, (_, i) => domaines.map((d) => d[i]))
    .flat()
    .filter(Boolean);
}
