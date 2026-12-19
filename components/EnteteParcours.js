/** L'en-tête commun aux trois pages de parcours. */
export default function EnteteParcours({ titre, chapo, modules, lecons, duree, niveau }) {
  return (
    <header className="mb-10">
      <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{titre}</h1>
      <p className="mt-3 max-w-prose text-slate-400 leading-relaxed">{chapo}</p>
      <p className="mt-3 text-sm text-slate-500">
        {modules} modules, {lecons} leçons, {duree} d'étude. {niveau}.
      </p>
    </header>
  );
}
