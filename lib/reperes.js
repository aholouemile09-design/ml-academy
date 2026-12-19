/**
 * Les images de motivation de l'accueil : de vraies photos, liées aux trois
 * formations, toutes vérifiées sur Wikimedia Commons et hébergées ici.
 */
const COMMONS = "https://commons.wikimedia.org/wiki/File:";

export const REPERES = [
  { id: "hamilton", l: 381, h: 400, phrase: "Ligne après ligne, jusqu'à la Lune.", legende: "Margaret Hamilton et le code de son équipe pour Apollo, 1969.", credit: "Draper Laboratory, domaine public", source: "Margaret_Hamilton_-_restoration.jpg" },
  { id: "cern", l: 563, h: 400, phrase: "Le web a commencé sur un seul ordinateur.", legende: "Le NeXT du CERN, premier serveur web.", credit: "Rama, CC BY-SA 2.0 fr, recadrée", source: "CERN-first-server-p1030757.jpg" },
  { id: "hoover", l: 568, h: 400, phrase: "Un chantier immense se découpe en étapes.", legende: "Les tours de prise d'eau du barrage Hoover, septembre 1934.", credit: "National Archives, domaine public", source: "Construction_Intake_Towers_Hoover_Dam_1934.jpg" },
  { id: "bug", l: 506, h: 400, phrase: "Un bug trouvé, ça se note.", legende: "Le papillon de nuit du calculateur Mark II, 9 septembre 1947.", credit: "Naval Surface Warfare Center, domaine public", source: "First_Computer_Bug,_1947.jpg" },
  { id: "johnson", l: 374, h: 400, phrase: "Refaire le calcul à la main, pour être sûr.", legende: "Katherine Johnson, mathématicienne de la NASA, 1966.", credit: "NASA, domaine public", source: "Katherine_Johnson_at_NASA,_in_1966.jpg" },
  { id: "icare", l: 523, h: 400, phrase: "Une prise solide, puis la suivante.", legende: "Ouvrier de l'Empire State Building, 1930.", credit: "Lewis Hine, The Met, CC0", source: "Icarus,_Empire_State_Building_MET_DT1655.jpg" },
  { id: "terre", l: 441, h: 400, phrase: "Quand ça bloque, prendre du recul.", legende: "Lever de Terre vu d'Apollo 8, 24 décembre 1968.", credit: "NASA, Bill Anders, domaine public", source: "NASA-Apollo8-Dec24-Earthrise.jpg" },
].map((r) => ({ ...r, image: `/reperes/${r.id}.webp`, source: COMMONS + r.source }));

/** Trois images qui changent chaque jour et reviennent toutes au fil de la semaine. */
export function reperesDuJour(maintenant = Date.now()) {
  const jour = Math.floor(maintenant / 86400000);
  return [0, 1, 2].map((i) => REPERES[(jour * 3 + i) % REPERES.length]);
}
