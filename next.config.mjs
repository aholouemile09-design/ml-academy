const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseHost = (() => {
  try {
    return new URL(supabaseUrl).host;
  } catch {
    return "";
  }
})();
const supabaseConnect = supabaseHost ? `https://${supabaseHost} wss://${supabaseHost}` : "";
const isDev = process.env.NODE_ENV !== "production";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Le texte des leçons est lu sur le disque au moment de la requête. Next
    // trace les fichiers à embarquer en suivant les `import` ; un chemin
    // construit à l'exécution lui échappe, et le dossier resterait sur la
    // machine de build. Les deux routes qui le lisent l'emportent donc
    // explicitement — sans ça, tout marche en local et renvoie 404 en ligne.
    outputFileTracingIncludes: {
      "/api/lecon/[piste]/[lecon]": ["./contenu/**/*.md"],
      "/api/recherche": ["./contenu/**/*.md"],
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
              "style-src 'self' 'unsafe-inline'",
              "font-src 'self'",
              "img-src 'self' data:",
              `connect-src 'self' https://api.anthropic.com https://api.github.com ${supabaseConnect}`.trim(),
              // blob: pour les livres personnels, lus depuis le navigateur.
              "frame-src 'self' blob:",
              "frame-ancestors 'none'",
            ].join("; "),
          },
        ],
      },
      {
        // Les livres s'affichent dans une iframe du site lui-même. Cette règle
        // vient après la générale, qui interdit tout cadre, et la remplace.
        source: "/livres/:fichier",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
