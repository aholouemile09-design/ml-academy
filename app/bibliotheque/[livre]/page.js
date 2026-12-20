import { notFound } from "next/navigation";
import LecteurPdf from "@/components/LecteurPdf";
import { LIVRES, getLivre } from "@/lib/livres";

export const dynamicParams = false;
export const generateStaticParams = () => LIVRES.map((l) => ({ livre: l.id }));

export async function generateMetadata({ params }) {
  const livre = getLivre((await params).livre);
  return { title: livre ? `${livre.titre} | CodeGraft Academy` : "Livre introuvable | CodeGraft Academy" };
}

export default async function PageLivre({ params }) {
  const livre = getLivre((await params).livre);
  if (!livre) notFound();
  return (
    <LecteurPdf src={`/livres/${livre.id}.pdf`} titre={livre.titre} auteur={livre.auteur} nomFichier={`${livre.id}.pdf`} />
  );
}
