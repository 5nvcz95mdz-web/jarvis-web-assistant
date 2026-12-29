// Démarrage : chaque étape a un nom ; quand l'une échoue, le joueur lit la vraie cause et quoi faire, et peut copier le détail.
export const ETAPES = { noyau: 'Mise en route du jeu', ecran: 'Préparation de l’affichage 3D', monde: 'Préparation du monde', partie: 'Recherche de ta partie', fichier: 'Lecture du jeu', depart: 'Hoenn se réveille' };
const NAVIGATEUR = 'Ouvre le jeu dans un navigateur à jour : Chrome, Edge, Firefox ou Safari.', APERCU = 'Si tu l’as ouvert depuis l’aperçu d’une application, enregistre d’abord le fichier, puis ouvre-le dans le navigateur.';
export const CAUSES = {
  webgl: ['L’affichage 3D est coupé ici', 'Le jeu a besoin de WebGL 2, la 3D des navigateurs. Il ne répond pas sur cette page.', [NAVIGATEUR, 'Dans les réglages du navigateur, active « Utiliser l’accélération graphique si disponible », puis relance-le.', APERCU]],
  webgl1: ['Navigateur trop ancien pour la 3D du jeu', 'Il connaît WebGL 1 mais pas WebGL 2, dont le jeu a besoin.', [NAVIGATEUR, 'Sur iPhone et iPad, il faut iOS 15 ou une version plus récente.']],
  noyau: ['Le jeu n’a pas pu se mettre en route', 'Cette page n’a pas le droit de faire tourner le jeu, ou il manque de la mémoire.', [APERCU, 'Ferme les autres onglets, puis recharge la page.', NAVIGATEUR]],
  fichier: ['Le fichier du jeu n’a pas pu être lu', 'Il est peut-être incomplet.', ['Télécharge-le de nouveau en entier, puis réessaie.']],
  ecran: ['L’affichage s’est arrêté', 'La carte graphique a refusé une partie du dessin.', ['Recharge la page : ta partie reprend où tu en étais.', 'Dans les réglages du jeu, choisis la qualité « Légère ».', 'Mets à jour le navigateur et le pilote de la carte graphique.']],
  perdu: ['L’appareil a repris la carte graphique', 'Cela arrive quand la mémoire manque ou après une mise en veille. Ta partie a été gardée.', ['Recharge la page pour reprendre où tu en étais.']],
  autre: ['Le jeu s’est arrêté', 'Une erreur imprévue s’est produite.', ['Recharge la page : ta partie reprend où tu en étais.', NAVIGATEUR]],
};
export class Blocage extends Error { constructor(cause, detail) { super(detail ?? CAUSES[cause]?.[1]); this.cause_ = cause; } }
export function carte3D() { // ce que l'appareil sait dessiner, sans rien garder d'ouvert
  const c = document.createElement('canvas'); let g = null, e = ''; c.addEventListener('webglcontextcreationerror', x => { e = x.statusMessage; }); try { g = c.getContext('webgl2'); } catch (x) { e = String(x); }
  if (!g) { let un = null; try { un = document.createElement('canvas').getContext('webgl'); } catch { } return { deux: false, un: !!un, erreur: e }; }
  const x = g.getExtension('WEBGL_debug_renderer_info'), nom = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)), r = { deux: true, nom, taille: g.getParameter(g.MAX_TEXTURE_SIZE), logiciel: /swiftshader|llvmpipe|softpipe|basic render|software/i.test(nom) }; g.getExtension('WEBGL_lose_context')?.loseContext(); return r;
}
export function verifier3D(c) { if (!c.deux) throw new Blocage(c.un ? 'webgl1' : 'webgl', 'WebGL 2 absent' + (c.erreur ? ' : ' + c.erreur : '')); }
export function rapport(g, e) { // détail technique à copier, sans rien de personnel
  let isole = false; try { isole = self !== top; } catch { isole = true; } const l = g.carte ?? {}, m = performance.memory;
  return [`Genesis ${g.version}`, `Étape : ${g.etape ?? '?'} · mode ${g.mode}${g.etat ? ' · ' + g.etat : ''}${g.geo?.cle ? ' · carte ' + g.geo.cle : ''}`, e ? `Erreur : ${String(e.stack && !e.stack.startsWith(e.name) ? e + '\n' + e.stack : e.stack ?? e).slice(0, 900)}` : '', g.fautesGL?.length ? `Dessin : ${g.fautesGL.join(' | ').slice(0, 900)}` : '', `Carte : ${l.nom ?? 'aucune'}${l.taille ? ' · ' + l.taille : ''} · qualité ${g.qualite ?? '?'}${g.moyen ? ' · ' + (1000 * g.moyen).toFixed(0) + ' ms par image' : ''}`, `Page : ${location.protocol}${isole ? ' dans un cadre' : ''} · ${innerWidth}×${innerHeight} @${devicePixelRatio}${m ? ' · ' + Math.round(m.usedJSHeapSize / 1048576) + ' Mo' : ''}`, `Noyau : ${g.jeu?.sorte ?? 'aucun'} · stockage ${g.stock?.durable ? 'oui' : 'non' + (g.stock?.erreur ? ' (' + g.stock.erreur + ')' : '')}`, `Navigateur : ${navigator.userAgent}`].filter(Boolean).join('\n');
}
