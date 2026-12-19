// Pictogrammes au trait, un seul dessin par idée. Ils héritent de la couleur
// du texte (`currentColor`) et de sa taille (1em) : rien à régler à l'appel.
// Purement décoratifs : le sens est toujours porté par le texte voisin ou par
// l'aria-label du bouton.
const TRACES = {
  coche: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  cercle: <circle cx="12" cy="12" r="7" />,
  croix: <path d="M6 6l12 12M18 6 6 18" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  bas: <path d="m6 9.5 6 6 6-6" />,
  haut: <path d="m6 14.5 6-6 6 6" />,
  envoyer: <path d="M12 19V5M6 11l6-6 6 6" />,
  lecture: <path d="M8 5.5v13l10.5-6.5z" />,
  pause: <path d="M8.5 6v12M15.5 6v12" />,
  recherche: <path d="M16 16l4.5 4.5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z" />,
  minuteur: <path d="M12 8v5l3 2M20 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM10 2.5h4" />,
  question: <path d="M4 5h16v11H11l-4.5 4v-4H4z" />,
};

export default function Icone({ nom, className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
      className={`inline-block shrink-0 align-[-0.125em] ${className}`} aria-hidden="true"
    >
      {TRACES[nom]}
    </svg>
  );
}
