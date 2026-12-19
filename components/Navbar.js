"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef } from "react";
import { useUserProgress } from "@/lib/userProgress";
import { AVATAR_COLORS, initiales } from "@/lib/avatars";
import { useTheme } from "@/lib/theme";
import { computeStreak } from "@/lib/streak";
import Icone from "@/components/Icone";
import Logo from "@/components/Logo";

const NAV_GROUPS = [
  {
    label: "Formations",
    links: [
      { href: "/parcours", label: "Machine learning" },
      { href: "/webdev", label: "Développement web" },
      { href: "/pmp", label: "Gestion de projet (PMP)" },
      { href: "/certifications", label: "Certifications" },
      { href: "/aller-plus-loin", label: "Aller plus loin" },
      { href: "/aller-plus-loin/masters", label: "Masters spécialisés" },
    ],
  },
  {
    label: "Pratiquer",
    links: [
      { href: "/reviser", label: "Réviser" },
      { href: "/projets", label: "Projets" },
      { href: "/projets/publier", label: "Publier sur GitHub" },
      { href: "/pmp/examen-blanc", label: "Examen blanc PMP" },
      { href: "/certifications/prep/c6", label: "Préparation AWS CLF" },
      { href: "/tuteur", label: "Tuteur AI" },
    ],
  },
  {
    label: "Bibliothèque",
    links: [
      { href: "/bibliotheque", label: "Livres" },
      { href: "/ressources", label: "Ressources" },
      { href: "/principes", label: "Les principes" },
    ],
  },
  {
    label: "Mon suivi",
    links: [
      { href: "/dashboard", label: "Tableau de bord" },
      { href: "/espace", label: "Mon espace" },
      { href: "/plan", label: "Plan d'étude" },
      { href: "/calendrier", label: "Plan général" },
      { href: "/journal", label: "Mon journal" },
      { href: "/certificat", label: "Certificats" },
      { href: "/parametres", label: "Paramètres" },
    ],
  },
];

// Le lien le plus précis gagne : /projets/publier n'allume pas aussi « Projets ».
const lienActif = (pathname) =>
  NAV_GROUPS.flatMap((g) => g.links)
    .filter((l) => pathname === l.href || pathname.startsWith(l.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

export default function Navbar() {
  const pathname = usePathname();
  const progress = useUserProgress();
  const [open, setOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const closeTimer = useRef(null);
  const profileTimer = useRef(null);
  const { theme, toggleTheme } = useTheme();
  const user = progress?.user;

  const profileColor = user ? AVATAR_COLORS.find(c => c.id === progress.colorId) || AVATAR_COLORS[0] : null;
  const serie = user ? computeStreak(progress.activityDates || []).current : 0;
  const sigle = user ? initiales(progress.displayName || user.email) : "";

  const handleEnter = (label) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveGroup(label);
  };
  const handleLeave = () => {
    closeTimer.current = setTimeout(() => setActiveGroup(null), 150);
  };

  const actif = lienActif(pathname);
  const isActive = (href) => href === actif;
  // Au clavier, un menu ouvert se referme avec Échap ou en le quittant.
  const fermeture = (fermer) => ({
    onKeyDown: (e) => e.key === "Escape" && fermer(),
    onBlur: (e) => !e.currentTarget.contains(e.relatedTarget) && fermer(),
  });

  return (
    <header className="sticky top-0 z-50 bg-ink-950 border-b border-ink-700">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 min-h-[44px] font-bold text-lg text-white shrink-0" aria-label="CodeGraft Academy : accueil">
          <Logo className="w-7 h-7 text-accent-light" />
          CodeGraft
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_GROUPS.map((group) => (
            <div
              key={group.label}
              className="relative"
              onMouseEnter={() => handleEnter(group.label)}
              onMouseLeave={handleLeave}
              {...fermeture(() => setActiveGroup(null))}
            >
              <button
                type="button"
                aria-expanded={activeGroup === group.label}
                onClick={() => handleEnter(group.label)}
                className={`px-3 min-h-[44px] text-[15px] transition-colors flex items-center gap-1 ${
                  group.links.some((l) => isActive(l.href))
                    ? "text-white font-semibold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {group.label}
                <span className="text-xs text-slate-600"><Icone nom="bas" /></span>
              </button>
              {activeGroup === group.label && (
                <div
                  className="absolute left-0 top-full nav-dropdown bg-ink-900 border border-ink-700 rounded-xl shadow-lg py-2 min-w-[160px] z-50"
                  onMouseEnter={() => handleEnter(group.label)}
                  onMouseLeave={handleLeave}
                >
                  {group.links.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setActiveGroup(null)}
                      aria-current={isActive(l.href) ? "page" : undefined}
                      className={`block px-4 py-2 text-sm whitespace-nowrap transition-colors ${
                        isActive(l.href)
                          ? "text-white font-semibold bg-ink-800"
                          : "text-slate-300 hover:text-white hover:bg-ink-800"
                      }`}
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* XP + Profile switcher + mobile menu */}
        <div className="flex items-center gap-3">
          <Link href="/recherche" className="hidden lg:inline-flex items-center gap-2 min-h-[44px] px-2 text-[15px] text-slate-400 hover:text-white">
            <Icone nom="recherche" />
            Rechercher
          </Link>
          {user && (
            <span className="hidden sm:block text-sm text-slate-400 tabular-nums">
              {progress.xp} XP
              {serie > 0 && `, ${serie} jour${serie > 1 ? "s" : ""} de suite`}
            </span>
          )}

          {/* Compte : avatar + menu, ou liens connexion/inscription */}
          {user ? (
            <div className="relative hidden sm:block"
              {...fermeture(() => setProfileOpen(false))}
              onMouseEnter={() => { if (profileTimer.current) clearTimeout(profileTimer.current); setProfileOpen(true); }}
              onMouseLeave={() => { profileTimer.current = setTimeout(() => setProfileOpen(false), 150); }}>
              <button
                type="button"
                aria-label="Mon compte"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen(true)}
                className={`w-9 h-9 rounded-full overflow-hidden flex items-center justify-center text-sm font-semibold ${profileColor.bg}`}
              >
                {progress.avatarUrl ? <img src={progress.avatarUrl} alt="" className="w-full h-full object-cover" /> : sigle}
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-full mt-1 nav-dropdown bg-ink-900 border border-ink-700 rounded-xl shadow-lg py-2 min-w-[180px] z-50"
                  onMouseEnter={() => { if (profileTimer.current) clearTimeout(profileTimer.current); }}
                  onMouseLeave={() => { profileTimer.current = setTimeout(() => setProfileOpen(false), 150); }}>
                  <p className="px-4 py-1.5 text-sm text-white truncate">{progress.displayName || user.email}</p>
                  <div className="border-t border-ink-700 mt-1 pt-1">
                    <Link href="/profils" onClick={() => setProfileOpen(false)}
                      className="block px-4 py-2 text-sm text-slate-400 hover:text-accent-light hover:bg-ink-800 transition-colors">
                      Mon compte
                    </Link>
                    <form action="/auth/logout" method="post">
                      <button type="submit" className="w-full text-left px-4 py-2 text-sm text-rose-400 hover:bg-ink-800 transition-colors">
                        Se déconnecter
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/connexion" className="inline-flex items-center min-h-[44px] text-sm text-slate-400 hover:text-white px-2">Connexion</Link>
              <Link href="/inscription" className="btn-primary">
                Créer un compte
              </Link>
            </div>
          )}

          {/* Bouton thème sombre / clair */}
          <button
            onClick={toggleTheme}
            className="w-11 h-11 inline-flex items-center justify-center rounded-lg hover:bg-ink-800 transition-colors text-slate-400 hover:text-accent-light"
            title={theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre"}
            aria-label="Changer le thème"
          >
            {/* Deux traits plutôt que deux emoji : l'emoji soleil s'affiche en
                jaune vif quel que soit le thème et ne suit pas la couleur du
                bouton au survol. Un SVG en currentColor, si. */}
            <svg
              width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" aria-hidden="true"
            >
              {theme === "dark" ? (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
                </>
              ) : (
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              )}
            </svg>
          </button>

          <button
            className="lg:hidden w-11 h-11 -mr-2 inline-flex items-center justify-center text-xl text-slate-400 hover:text-white"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
          >
            <Icone nom={open ? "croix" : "menu"} />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t border-ink-700 bg-ink-900 px-4 py-4 space-y-4 max-h-[calc(100dvh-4rem)] overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="text-sm text-slate-500 font-semibold mb-1 px-3">{group.label}</div>
              {group.links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center min-h-[44px] px-3 rounded-lg ${
                    isActive(l.href)
                      ? "text-white bg-ink-800"
                      : "text-slate-300 hover:bg-ink-800"
                  }`}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          ))}
          <div className="pt-3 border-t border-ink-700">
            {[{ href: "/recherche", label: "Rechercher" }, ...(user ? [{ href: "/profils", label: "Mon compte" }] : [{ href: "/connexion", label: "Connexion" }, { href: "/inscription", label: "Créer un compte" }])].map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex items-center min-h-[44px] px-3 rounded-lg text-slate-300 hover:bg-ink-800">
                {l.label}
              </Link>
            ))}
            {user && (
              <form action="/auth/logout" method="post">
                <button type="submit" className="w-full text-left min-h-[44px] px-3 rounded-lg text-rose-400 hover:bg-ink-800">Se déconnecter</button>
              </form>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
