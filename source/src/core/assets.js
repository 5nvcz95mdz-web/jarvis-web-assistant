// Ressources lourdes (IA, OCR, voix, PDF), chargées à la demande : soit intégrées au fichier unique, soit servies par la même origine.
const cache = {};
async function bytes(name) {
  const el = document.getElementById('asset-' + name);
  let stream;
  if (el) { const s = atob(el.textContent.trim()), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); stream = new Blob([u]).stream(); }
  else if (globalThis.LOS_ASSETS) { const r = await fetch(globalThis.LOS_ASSETS + name + '.gz.bin'); if (!r.ok) throw new Error('Ressource absente : ' + name); stream = r.body; }
  else throw new Error('Ressource absente de cette version : ' + name);
  return new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
export const hasAsset = name => !!document.getElementById('asset-' + name) || !!globalThis.LOS_ASSETS;
export const assetUrl = (name, type = 'text/javascript') => cache[name] ??= bytes(name).then(b => URL.createObjectURL(new Blob([b], { type }))).catch(e => { delete cache[name]; throw e; });
export const assetBytes = async name => new Uint8Array(await bytes(name));
