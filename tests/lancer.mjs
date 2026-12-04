/**
 * Lanceur de la suite (scripts npm test:site, test:prod, test:apercu).
 *
 *   npm run test:site                                  # http://localhost:3000
 *   npm run test:site -- --project=mobile              # options Playwright
 *   npm run test:prod                                  # production
 *   npm run test:prod -- --envoi-reel                  # + UN vrai e-mail « [TEST] »
 *   npm run test:apercu -- https://…vercel.app         # aperçu de branche
 *
 * Les aperçus Vercel sont protégés : exporter VERCEL_AUTOMATION_BYPASS_SECRET
 * (Vercel → Settings → Deployment Protection → Protection Bypass for
 * Automation) pour que la suite passe la connexion.
 */
import { spawn } from 'node:child_process';

const [mode = 'site', ...reste] = process.argv.slice(2);
const env = { ...process.env };
const args = [];

for (const a of reste) {
  if (a === '--envoi-reel') env.ENVOI_REEL = '1';
  else if (mode === 'apercu' && /^https?:\/\//.test(a)) env.BASE_URL = a;
  else args.push(a);
}

if (mode === 'site') env.BASE_URL ??= 'http://localhost:3000';
if (mode === 'prod') env.BASE_URL = 'https://maddev-site.vercel.app';
if (mode === 'apercu' && !env.BASE_URL) {
  console.error('Adresse de l’aperçu manquante : npm run test:apercu -- https://…vercel.app');
  process.exit(2);
}
if (env.ENVOI_REEL === '1' && mode !== 'prod') {
  console.error('--envoi-reel n’est permis que sur la production (npm run test:prod -- --envoi-reel).');
  process.exit(2);
}

console.log(`Suite MADDEV → ${env.BASE_URL}${env.ENVOI_REEL === '1' ? ' (avec UN envoi réel)' : ''}`);
const enfant = spawn('npx', ['playwright', 'test', ...args], { env, stdio: 'inherit', shell: true });
enfant.on('exit', (code) => process.exit(code ?? 1));
