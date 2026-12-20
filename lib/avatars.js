// Les identifiants sont enregistrés dans les comptes : ils ne changent pas.
export const AVATAR_COLORS = [
  { id: "indigo", bg: "bg-[#3d4a73] text-[#fff]", ring: "ring-[#3d4a73]", hex: "#3d4a73", label: "Encre" },
  { id: "cyan", bg: "bg-[#1f6b78] text-[#fff]", ring: "ring-[#1f6b78]", hex: "#1f6b78", label: "Lagon" },
  { id: "emerald", bg: "bg-[#1c5a3a] text-[#fff]", ring: "ring-[#1c5a3a]", hex: "#1c5a3a", label: "Feuille" },
  { id: "rose", bg: "bg-[#9c2f4b] text-[#fff]", ring: "ring-[#9c2f4b]", hex: "#9c2f4b", label: "Framboise" },
  { id: "amber", bg: "bg-[#85560f] text-[#fff]", ring: "ring-[#85560f]", hex: "#85560f", label: "Miel" },
  { id: "violet", bg: "bg-[#6a3d6e] text-[#fff]", ring: "ring-[#6a3d6e]", hex: "#6a3d6e", label: "Prune" },
  { id: "sky", bg: "bg-[#2f6690] text-[#fff]", ring: "ring-[#2f6690]", hex: "#2f6690", label: "Ciel" },
  { id: "pink", bg: "bg-[#a8443a] text-[#fff]", ring: "ring-[#a8443a]", hex: "#a8443a", label: "Brique" },
  { id: "teal", bg: "bg-[#4d6b5c] text-[#fff]", ring: "ring-[#4d6b5c]", hex: "#4d6b5c", label: "Sauge" },
  { id: "orange", bg: "bg-[#8f4a24] text-[#fff]", ring: "ring-[#8f4a24]", hex: "#8f4a24", label: "Terre" },
];

// « Marie Curie » donne « MC », « marie@… » donne « M ».
export function initiales(nom = "") {
  const mots = nom.split("@")[0].trim().split(/\s+/).filter(Boolean);
  return (mots.length > 1 ? mots[0][0] + mots.at(-1)[0] : mots[0]?.[0] || "?").toUpperCase();
}
