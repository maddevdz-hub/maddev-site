import { ImageResponse } from 'next/og';
import {
  DD_BACK,
  DD_BACK_COLOR,
  DD_FRONT,
  DD_FRONT_COLOR,
  DD_VIEWBOX,
} from '@/components/brand/dd-paths';

/**
 * Image de partage 1200×630, servie pour les deux langues.
 *
 * C'est ce qui s'affiche quand un lien du site est collé sur WhatsApp,
 * Facebook ou LinkedIn — les canaux par lesquels passent nos prospects.
 *
 * ⚠️ La carte ne contient aucun texte arabe, et ce n'est pas un oubli.
 * Le moteur de rendu de next/og (satori) ne sait pas façonner l'écriture
 * arabe : il échoue sur les substitutions contextuelles du format GSUB
 * (« lookupType: 5 — substFormat: 3 is not yet supported »). Testé avec la
 * police par défaut puis avec Amiri : même échec, l'image n'était pas
 * générée du tout côté arabe. Une carte en écriture latine, lisible par
 * tous nos publics, vaut mieux qu'un lien sans aperçu.
 *
 * Pour une version arabe (ou française) préparée à la main, déposer le PNG
 * 1200×630 dans public/og/og-ar.png (ou og-fr.png) : lib/metadata.ts le
 * préfère à cette route au prochain build, sur toutes les pages.
 *
 * Route ordinaire (/{locale}/og) et non convention de fichier
 * opengraph-image.tsx : une image déclarée par convention de fichier passe
 * DEVANT celle des métadonnées sur la page d'accueil, et un PNG déposé
 * n'aurait jamais pu la remplacer.
 *
 * Runtime edge : la variante Node de @vercel/og résout mal ses ressources
 * internes et casse la construction sous Windows.
 */
export const runtime = 'edge';

const size = { width: 1200, height: 630 };

/*
 * Pas de generateStaticParams : Next 15 l'interdit avec le runtime edge, et
 * une route edge n'était de toute façon jamais pré-générée. L'image reste
 * rendue à la demande, comme avant.
 */

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: '#0e0f14',
          // Deux halos corail, comme les fonds du site.
          backgroundImage:
            'radial-gradient(circle at 12% 8%, rgba(255,90,95,.28) 0%, rgba(255,90,95,0) 45%), radial-gradient(circle at 92% 96%, rgba(255,138,95,.22) 0%, rgba(255,138,95,0) 48%)',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Monogramme DD — tracés générés depuis public/logo/maddev-mark.svg */}
        <svg width="191" height="136" viewBox={DD_VIEWBOX}>
          <path d={DD_BACK} fill={DD_BACK_COLOR} />
          <path d={DD_FRONT} fill={DD_FRONT_COLOR} />
        </svg>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/*
            La promesse seule. L'énumération des services qui figurait ici
            renvoyait un catalogue là où le lien doit porter un bénéfice —
            et elle contredisait le titre de la page.
          */}
          <div
            style={{
              fontSize: 68,
              fontWeight: 700,
              color: '#f4f2ef',
              lineHeight: 1.15,
              letterSpacing: -1.5,
            }}
          >
            Des sites qui rapportent des commandes
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginTop: 10,
            }}
          >
            <div
              style={{
                width: 56,
                height: 6,
                borderRadius: 3,
                background: '#ff5a5f',
              }}
            />
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: '#ff8a5f',
                letterSpacing: 2,
              }}
            >
              MADDEV
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      headers: { 'Cache-Control': 'public, max-age=86400, immutable' },
    },
  );
}
