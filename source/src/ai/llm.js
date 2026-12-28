// IA locale : llama.cpp compilé en WebAssembly (wllama). Le modèle est un fichier GGUF choisi par l'élève. Aucun appel réseau.
import { Wllama, LoggerWithoutDebug } from '@wllama/wllama';
import { assetUrl } from '../core/assets.js';
import * as db from '../core/db.js';
export const MODELS = [
  { id: 'qwen35-08', name: 'Qwen3.5 0.8B', size: 0.53, ram: 1, tier: 'Léger', licence: 'Apache 2.0', url: 'https://huggingface.co/unsloth/Qwen3.5-0.8B-GGUF', dl: 'https://huggingface.co/unsloth/Qwen3.5-0.8B-GGUF/resolve/main/Qwen3.5-0.8B-Q4_K_M.gguf', note: 'Pour un téléphone ou une tablette récents. Explications simples, erreurs fréquentes.' },
  { id: 'qwen35-2', name: 'Qwen3.5 2B', size: 1.3, ram: 2.1, tier: 'Intermédiaire', licence: 'Apache 2.0', url: 'https://huggingface.co/unsloth/Qwen3.5-2B-GGUF', dl: 'https://huggingface.co/unsloth/Qwen3.5-2B-GGUF/resolve/main/Qwen3.5-2B-Q4_K_M.gguf', note: 'Pour un ordinateur avec 8 Go de mémoire. Plus juste, plus lent.' },
  { id: 'gemma4-e2b', name: 'Gemma 4 E2B', size: 3.1, ram: 4.5, tier: 'Avancé', licence: 'Apache 2.0', url: 'https://huggingface.co/unsloth/gemma-4-E2B-it-GGUF', dl: 'https://huggingface.co/unsloth/gemma-4-E2B-it-GGUF/resolve/main/gemma-4-E2B-it-Q4_K_M.gguf', note: 'Pour un ordinateur avec 16 Go de mémoire, de préférence avec une carte graphique.' },
];
export const status = { state: 'off', name: '', speed: null, error: '' };
const subs = new Set(); export const onStatus = f => { subs.add(f); return () => subs.delete(f); }; const set = o => { Object.assign(status, o); subs.forEach(f => f()); };
let w = null, ctl = null;
export const ready = () => status.state === 'ready' || status.state === 'busy';
export async function load(file, { remember = false } = {}) {
  if (!/\.gguf$/i.test(file.name || status.name)) throw new Error('Choisis un fichier de modèle qui se termine par .gguf.');
  if (new TextDecoder().decode(await file.slice(0, 4).arrayBuffer()) !== 'GGUF') throw new Error('Ce fichier n’est pas un modèle GGUF valide, ou son téléchargement est incomplet.');
  await unload(); set({ state: 'loading', name: file.name, error: '' });
  try {
    w = new Wllama({ default: await assetUrl('llm', 'application/wasm') }, { suppressNativeLog: true, logger: LoggerWithoutDebug });
    w.setCompat(globalThis.LOS_ASSETS && needsCompat() ? { wasm: await assetUrl('llmcompat', 'application/wasm') } : null);
    await w.loadModel([file], { n_ctx: 4096, n_batch: 256 }); set({ state: 'ready' });
    if (remember) try { await db.set('model', { name: file.name, blob: file }, 'blobs'); } catch { set({ error: 'Le modèle est chargé, mais trop lourd pour être gardé ici : il faudra le rechoisir à la prochaine ouverture.' }); }
  } catch (e) { w = null; set({ state: 'off', error: 'Le modèle n’a pas pu démarrer sur cet appareil. ' + (/memory|alloc|OOM/i.test(e.message) ? 'Il est trop gros pour sa mémoire : prends le modèle « Léger ».' : 'Essaie le modèle « Léger », ou télécharge-le de nouveau. Tout le reste de l’application fonctionne sans lui.') }); console.warn(e); throw new Error(status.error); }
}
// Safari a besoin d'une version compatible, plus lente : on ne la charge que si le navigateur l'exige.
const needsCompat = () => !('Suspending' in WebAssembly) && !/firefox/i.test(navigator.userAgent);
export async function restore() { try { const m = await db.get('model', 'blobs'); if (m?.blob) { await load(new File([m.blob], m.name), {}); return true; } } catch {} return false; }
export const saved = async () => { try { return (await db.get('model', 'blobs'))?.name || null; } catch { return null; } };
export const forget = () => db.del('model', 'blobs');
export async function unload() { if (w) { const x = w; w = null; ctl?.abort(); try { await x.exit(); } catch {} } set({ state: 'off' }); }
export const stop = () => ctl?.abort();
export async function chat(messages, { onText, max = 420, temperature = .4 } = {}) {
  if (status.state !== 'ready') throw new Error('IA locale non disponible'); set({ state: 'busy' }); ctl = new AbortController(); let out = '', n = 0; const t = performance.now();
  try {
    const it = await w.createChatCompletion({ messages, max_tokens: max, temperature, top_p: .9, stream: true, abortSignal: ctl.signal, chat_template_kwargs: { enable_thinking: false } });
    for await (const c of it) { const d = c.choices?.[0]?.delta?.content; if (d) { out += d; n++; onText?.(clean(out)); } }
  } catch (e) { if (e.name !== 'AbortError' && !ctl.signal.aborted) throw e; } finally { set({ state: w ? 'ready' : 'off', speed: n > 5 ? n / ((performance.now() - t) / 1000) : status.speed }); }
  return clean(out);
}
const clean = s => s.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trimStart();
