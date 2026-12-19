// « Entaille » : le greffon, un losange, posé dans la souche fendue.
// Une seule couleur, celle du texte. Le même tracé est dans app/icon.svg.
export default function Logo({ className = "" }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d="M4 29V15.5L13.5 25V29ZM18.5 29V25L28 15.5V29ZM16 3L24.5 11.5L16 20L7.5 11.5Z" />
    </svg>
  );
}
