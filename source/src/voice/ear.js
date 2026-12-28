// L'oreille : ce que dit l'élève devient du texte sur son appareil, sans internet. Sert à l'oral, à la dictée et à transcrire un cours enregistré.
import { assetUrl, assetBytes } from '../core/assets.js'; import { depot, motor, abort } from './depot.js'; import M from './oreille.json' with { type: 'json' }; import { chiffres } from './chiffres.js';
const D = depot(M, { kind: 'oreille', flag: 'oreille', name: 'La reconnaissance vocale', file: 'oreille' }); export const SIZE = M.size, { status, onChange, here, can, init, install, check } = D;
const E = motor(D, { name: 'La reconnaissance vocale', url: () => assetUrl('oreille'), load: async (ask, threads) => {
  const wasm = await assetBytes('handwasm'); await ask({ boot: { engine: await assetUrl('hand'), wasm, threads: Math.min(threads, 2) } }, [wasm.buffer]);
  for (const k of ['encoder', 'decoder', 'joiner']) { const data = await D.raw(k); await ask({ net: k, data }, [data.buffer]); }
  await ask({ words: new TextDecoder().decode(await D.raw('tokens')).trim().split('\n').map(l => l.slice(0, l.lastIndexOf(' '))) });
} }); let idle = 0, turn = Promise.resolve();
const rest = () => { clearTimeout(idle); idle = setTimeout(sleep, 240000); };
export const ready = E.ready, sleep = () => { clearTimeout(idle); E.sleep(); }, remove = () => { sleep(); return D.remove(); };
// Une écoute : on pousse le son du micro, on reçoit le texte entendu jusque-là et la durée du silence en cours.
export async function open(rate) { await ready(); clearTimeout(idle); await E.ask({ begin: rate }); return { async push(pcm, last = false) { const r = await E.ask({ pcm, last }, [pcm.buffer]); if (last) rest(); return { text: chiffres(r.text || ''), quiet: r.quiet, doubt: r.doubt }; }, drop() { E.ask({ drop: true }).catch(() => {}); rest(); } }; }

// Le micro. Rend les échantillons bruts, sans jamais les enregistrer. Pendant un oral il reste ouvert : l'autorisation n'est demandée qu'une fois.
export async function mic(onPcm = null) {
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); } catch (e) { throw new Error(e.name === 'NotAllowedError' ? 'Le micro est refusé. Autorise-le pour cette page, puis réessaie.' : 'Je ne trouve pas de micro.'); }
  const ctx = new (globalThis.AudioContext || globalThis.webkitAudioContext)(); await ctx.resume().catch(() => {}); const src = ctx.createMediaStreamSource(stream), p = ctx.createScriptProcessor(4096, 1, 1), mute = ctx.createGain(); mute.gain.value = 0; const me = { rate: ctx.sampleRate, on: onPcm, stop() { p.onaudioprocess = null; try { src.disconnect(); p.disconnect(); } catch {} stream.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); } }; p.onaudioprocess = e => me.on?.(e.inputBuffer.getChannelData(0).slice()); src.connect(p); p.connect(mute); mute.connect(ctx.destination); return me;
}
// Écoute l'élève jusqu'à ce qu'il ait fini : un vrai silence après avoir parlé, ou « J'ai fini ». Le silence avant de parler est du temps pour réfléchir.
export function listen({ onText, onLevel, signal, pause = 1.9, patience = 45, micro = null } = {}) {
  let done; const stop = new Promise(r => { done = r; }), out = (async () => {
    let ear = null, text = '', queue = [], n = 0, m = null, last = Promise.resolve(), heard = 0, over = false; const begin = performance.now();
    const hear = x => { let s = 0; for (const v of x) s += v * v; onLevel?.(Math.min(1, Math.sqrt(s / x.length) * 7)); if (Math.sqrt(s / x.length) > .012) heard = performance.now(); queue.push(x); if (++n % 5 === 0 && ear && !over) flush(); }; if (micro) { m = micro; m.on = hear; } else m = await mic(hear); const shut = () => { if (micro) micro.on = null; else m.stop(); };
    const join = () => { const b = new Float32Array(queue.reduce((a, x) => a + x.length, 0)); let o = 0; for (const x of queue) { b.set(x, o); o += x.length; } queue = []; return b; };
    const flush = () => { if (!queue.length) return; const b = join(); last = last.then(() => ear.push(b)).then(r => { if (r.text !== text) onText?.(text = r.text); const calm = (performance.now() - heard) / 1000; if (text && r.quiet > pause * .6 && calm > pause || !text && (performance.now() - begin) / 1000 > patience) done(); }).catch(e => { bad = e; done(); }); }; let bad = null;
    signal?.addEventListener('abort', done, { once: true }); const away = () => { if (document.hidden) done(); }; if (!micro) document.addEventListener('visibilitychange', away); // application masquée : le micro s'éteint
    try { ear = await open(m.rate); flush(); await stop; over = true; shut(); await last; if (bad) throw bad; abort(signal); const b = join(); const r = await ear.push(b.length ? b : new Float32Array(160), true); onText?.(r.text); return r.text; } catch (e) { shut(); ear?.drop(); throw e; } finally { document.removeEventListener('visibilitychange', away); }
  })(); return { done: () => done(), text: out };
}
// Transcrit un enregistrement entier, par morceaux, avec l'avancement.
export async function transcribe(blob, { onProgress, onText, signal } = {}) {
  const C = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext, buf = await new C(1, 1, 16000).decodeAudioData(await blob.arrayBuffer()).catch(() => { throw new Error('Ce format audio n’est pas lisible par ce navigateur. Essaie un fichier mp3, m4a ou wav.'); }); abort(signal);
  const run = async () => { const n = buf.length, B = 16000 * 10, a = buf.getChannelData(0), b = buf.numberOfChannels > 1 ? buf.getChannelData(1) : null, ear = await open(buf.sampleRate); let text = '', doubt; try { for (let i = 0; i < n; i += B) { abort(signal); const x = a.slice(i, i + B); if (b) for (let k = 0; k < x.length; k++) x[k] = (x[k] + b[i + k]) / 2; ({ text, doubt } = await ear.push(x, i + B >= n)); onProgress?.(Math.min(1, (i + B) / n)); onText?.(text); } } catch (e) { ear.drop(); throw e; } return { text, doubt: doubt || [], seconds: buf.duration }; }; const job = turn.then(run); turn = job.catch(() => {}); return job;
}
