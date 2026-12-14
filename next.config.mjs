/*
 * Politique de contenu (CSP), d'abord en Report-Only : le navigateur signale
 * dans la console ce qu'il aurait bloqué, sans rien bloquer. Après une
 * semaine sans signalement d'une ressource du site, passer l'en-tête en
 * Content-Security-Policy.
 *
 * Construite d'après ce que le site charge réellement : tout vient de
 * lui-même (scripts Next, polices next/font auto-hébergées, images locales).
 * - 'unsafe-inline' pour les scripts : Next injecte ses données de rendu et
 *   le JSON-LD en scripts en ligne ; des nonces exigeraient un rendu
 *   dynamique de chaque page.
 * - 'unsafe-inline' pour les styles : attributs style (framer-motion, next/font).
 * - data: pour les aperçus flous des photos de démos, blob: pour l'export
 *   de fichier de l'admin de démo.
 * - api.resend.com n'apparaît pas : il n'est appelé que côté serveur.
 * - frame-ancestors 'self' : DemoEmbed affiche nos propres démos en iframe.
 * - En développement seulement : eval et websocket du rechargement à chaud.
 */
const dev = process.env.NODE_ENV !== 'production';
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${dev ? ' ws: wss:' : ''}`,
  "frame-src 'self'",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
].join('; ');

const entetesSecurite = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'Content-Security-Policy-Report-Only', value: csp },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Pas d'en-tête « X-Powered-By: Next.js » dans les réponses.
  poweredByHeader: false,
  /*
   * Next 15 diffuse les métadonnées après le <head> pour les navigateurs et
   * ne les garde dans le <head> que pour les robots qu'il reconnaît. Ici on
   * les veut toujours dans le <head> (comme sous Next 14) : un robot inconnu
   * doit lire le noindex des démos et les balises de partage.
   */
  htmlLimitedBots: /.*/,
  /*
   * WebP seulement : l'optimiseur d'images ne produit plus d'AVIF (avis de
   * sécurité Next.js sur le traitement AVIF, décembre 2026). Aucune image
   * SVG ne passe par l'optimiseur : dangerouslyAllowSVG reste absent.
   */
  images: {
    formats: ['image/webp'],
  },

  /** En-têtes de sécurité, sur tout le site (pages, démos, fichiers statiques). */
  async headers() {
    return [{ source: '/:path*', headers: entetesSecurite }];
  },

  /**
   * `/realisations` a été supprimée en septembre 2026 — voir i18n/config.ts.
   *
   * La redirection est permanente et non temporaire : l'adresse ne reviendra
   * pas sous cette forme, et un permanent transmet à Google le crédit
   * accumulé par l'ancienne page au lieu de le perdre. Les deux formes sont
   * couvertes — avec préfixe de langue et sans, le lien ayant pu être
   * partagé sous n'importe laquelle.
   *
   * `statusCode: 301` plutôt que `permanent: true`, qui produit un 308.
   * Les deux sont permanents et équivalents pour Google, mais le 301 est
   * compris par tout ce qui est ancien — proxies, robots tiers, signets.
   */
  async redirects() {
    return [
      {
        source: '/realisations',
        destination: '/services',
        statusCode: 301,
      },
      {
        source: '/:locale(ar|fr)/realisations',
        destination: '/:locale/services',
        statusCode: 301,
      },
      /*
       * Services retirés ou renommés (plan V2) : leurs liens de devis
       * (/contact?service=…) mènent au service qui a pris le relais.
       *   campagne-publicitaire → page-produit (sa promesse : la page
       *                           d'arrivée et le pixel)
       *   plateforme-sur-mesure → application
       * Les ancres /services#… ne passent jamais par le serveur (un
       * fragment n'est pas envoyé) : components/ui/HashScroll.tsx les
       * renvoie au même endroit, côté navigateur.
       */
      ...[
        ['campagne-publicitaire', 'page-produit'],
        ['plateforme-sur-mesure', 'application'],
      ].map(([ancien, nouveau]) => ({
        source: '/:locale(ar|fr)/contact',
        has: [{ type: 'query', key: 'service', value: ancien }],
        destination: `/:locale/contact?service=${nouveau}`,
        statusCode: 301,
      })),
    ];
  },
};

export default nextConfig;
