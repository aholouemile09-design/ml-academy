import { SYLLABUS } from "@/lib/syllabus";

/**
 * Livres lus directement sur le site.
 *
 * Un livre n'entre ici que si sa licence autorise la redistribution et que le
 * PDF vient du site de l'auteur ou de l'éditeur. « Gratuit en ligne » ne suffit
 * pas : « Mathematics for Machine Learning », par exemple, est en accès libre
 * mais sa diffusion reste réservée. Ces livres-là sont donnés en lien.
 *
 * Les licences NC interdisent l'usage commercial. Si CodeGraft devient payant,
 * seul le guide Scrum (CC BY-SA) peut rester.
 */
export const LIVRES = [
  {
    id: "think-python",
    titre: "Think Python, 2e édition",
    auteur: "Allen B. Downey",
    langue: "Anglais",
    pages: 244,
    licence: "CC BY-NC 3.0",
    source: "https://greenteapress.com/wp/think-python-2e/",
    pourquoi: "Les bases de Python expliquées à quelqu'un qui n'a jamais programmé, avec des exercices courts à chaque chapitre.",
  },
  {
    id: "think-stats",
    titre: "Think Stats, 2e édition",
    auteur: "Allen B. Downey",
    langue: "Anglais",
    pages: 264,
    licence: "CC BY-NC-SA 4.0",
    source: "https://greenteapress.com/wp/think-stats-2e/",
    pourquoi: "Les statistiques par le code : distributions, estimation et tests d'hypothèse, calculés en Python plutôt que démontrés.",
  },
  {
    id: "understanding-deep-learning",
    titre: "Understanding Deep Learning",
    auteur: "Simon J. D. Prince",
    langue: "Anglais",
    pages: 541,
    licence: "CC BY-NC-ND",
    source: "https://udlbook.github.io/udlbook/",
    pourquoi: "Du perceptron aux Transformers et à la diffusion. Les schémas montrent ce que chaque couche fait aux données.",
  },
  {
    id: "pro-git",
    titre: "Pro Git, 2e édition",
    auteur: "Scott Chacon et Ben Straub",
    langue: "Français",
    pages: 522,
    licence: "CC BY-NC-SA 3.0",
    source: "https://git-scm.com/book/fr/v2",
    pourquoi: "Les chapitres 1 à 3 couvrent le travail quotidien ; le chapitre 10 explique ce que Git stocke.",
  },
  {
    id: "eloquent-javascript",
    titre: "Eloquent JavaScript, 4e édition",
    auteur: "Marijn Haverbeke",
    langue: "Anglais",
    pages: 463,
    licence: "CC BY-NC 3.0",
    source: "https://eloquentjavascript.net/",
    pourquoi: "Le langage d'abord, puis le navigateur et Node.js, avec plusieurs projets complets à construire.",
  },
  {
    id: "guide-scrum",
    titre: "Le guide Scrum 2020",
    auteur: "Ken Schwaber et Jeff Sutherland",
    langue: "Français",
    pages: 15,
    licence: "CC BY-SA 4.0",
    source: "https://scrumguides.org/",
    pourquoi: "Le texte officiel, quinze pages. La référence de toutes les questions agiles du PMP.",
  },
];

export const getLivre = (id) => LIVRES.find((l) => l.id === id);

const cle = (titre) => titre.toLowerCase().split(/[,:(]/)[0].trim();

/**
 * Les autres livres cités par les modules, sans doublon ni livre déjà lisible
 * ici. Ils viennent du syllabus : une lecture ajoutée à un module apparaît dans
 * la bibliothèque sans rien recopier.
 */
export function livresCites() {
  const vus = new Set(LIVRES.map((l) => cle(l.titre)).concat("scrum guide 2020"));
  const livres = [];
  for (const { books = [] } of Object.values(SYLLABUS)) {
    for (const b of books) {
      if (vus.has(cle(b.title))) continue;
      vus.add(cle(b.title));
      livres.push(b);
    }
  }
  return livres.sort((a, b) => a.title.localeCompare(b.title, "fr"));
}
