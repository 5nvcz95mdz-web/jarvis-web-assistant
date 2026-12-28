// Dit si l'application est prête à marcher sans internet, et comment la garder sur l'appareil.
// Sur iPhone et iPad, l'application de l'écran d'accueil a sa propre mémoire, séparée de Safari : il faut l'ouvrir une fois avec internet.
import { html, $, icon, toast } from './dom.js'; import { ART } from './art.js'; import { actions } from './registry.js'; import * as store from '../core/store.js'; import * as books from '../notebook/books.js'; import { ios } from './overlay.js'; import { render } from './app.js';
const web = !!globalThis.LOS_ASSETS && 'serviceWorker' in navigator, android = /Android/.test(navigator.userAgent), KEY = 'los-installer'; let ready = false, offer = null;
const seen = () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } }, note = v => { try { localStorage.setItem(KEY, v); } catch {} };
export const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
// Prête : le programme complet est dans le cache (l'installation est tout ou rien) et le relais hors ligne est actif.
export async function check() { if (!web) return false; const was = ready; try { const r = await navigator.serviceWorker.getRegistration(); ready = r?.active?.state === 'activated' && (await caches.keys()).some(k => k.startsWith('los-')); } catch { ready = false; } if (ready !== was) refresh(); return ready; }
export const isReady = () => !web || ready, inBrowser = () => web && !installed();
const refresh = () => { if (/^#?(accueil|reglages|aide)?(--|$)/.test(location.hash) && !$('#dialog').open && !document.activeElement?.matches('input,textarea')) render(true); };
if (web) { navigator.serviceWorker.ready.then(r => { const w = r.active; if (w.state === 'activated') check(); else w.addEventListener('statechange', check); }); navigator.serviceWorker.addEventListener('controllerchange', check); addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; refresh(); }); addEventListener('appinstalled', () => { offer = null; note('fait'); refresh(); }); }
export const offlineLine = () => !web ? 'Cette version est un fichier : elle marche toujours sans internet.' : ready ? 'Prête sans wifi : tout le programme est sur cet appareil.' : 'Pas encore prête sans wifi. Garde internet quelques secondes.';
const name = () => ios() ? /iPhone/.test(navigator.userAgent) ? 'cet iPhone' : 'cet iPad' : 'cet appareil';
export function installCard() {
  if (!web || seen() === 'fait') return '';
  if (installed()) return html`<section class="panel install" role="status">${ready ? html`<h2>${icon('check')}Prête sans wifi</h2><p>Tout le programme est sur ${name()}. Tu peux couper internet et continuer.</p><button class="btn" data-act="install-ok">Compris</button>` : html`<h2>Encore quelques secondes avec le wifi</h2><p>J’enregistre le programme sur ${name()}. Ce message changera quand ce sera prêt.</p>`}</section>`;
  if (seen() === 'plus tard' || !ios() && !android && !offer) return '';
  return html`<section class="panel install"><h2>Mets-la sur ${name()} pour l’ouvrir sans wifi</h2>${offer ? html`<p>Elle s’ouvrira comme une app, même sans internet.</p><div class="row wrap"><button class="btn main" data-act="install-go">Installer</button><button class="btn" data-act="install-later">Plus tard</button></div>` : html`${installSteps()}<button class="btn" data-act="install-later">Plus tard</button>`}${moving()}</section>`;
}
// Trois dessins, trois gestes. Une page web n'a pas le droit d'ouvrir elle-même le menu de partage de Safari : on montre où toucher.
export const installSteps = () => html`<ol class="isteps"><li>${ART.partager()}<p>${ios() ? html`<b>Touche Partager</b> ${icon('share', 20)} dans Safari. Il est parfois rangé sous le bouton « … ».` : html`<b>Ouvre le menu</b> du navigateur, en haut à droite.`}</p></li><li>${ART.ajouter()}<p><b>Choisis « ${ios() ? 'Sur l’écran d’accueil' : 'Ajouter à l’écran d’accueil'} »</b>, puis « Ajouter ».</p></li><li>${ART.icone()}<p><b>Ouvre la nouvelle icône</b> une fois avec le wifi. Quand elle affiche « Prête sans wifi », tu peux le couper.</p></li></ol>`;
const moving = () => (store.courses().length || books.all().length) && ios() ? html`<p class="small">L’app installée a sa propre mémoire. Pour y retrouver ce que tu as fait ici, <a href="#reglages--sauvegarde">enregistre une sauvegarde</a> et ouvre-la là-bas.</p>` : '';
export const canPrompt = () => !!offer;
actions['install-ok'] = () => { note('fait'); render(true); }; actions['install-later'] = () => { note('plus tard'); render(true); toast('Tu retrouveras ces étapes dans Réglages.'); };
actions['install-go'] = async () => { const o = offer; offer = null; await o.prompt(); const r = await o.userChoice; if (r?.outcome !== 'accepted') { offer = null; toast('Installation annulée.'); } render(true); };
actions['install-show'] = () => { note(''); location.hash = 'accueil'; };
