// Les clés d'accès. Par défaut une clé ne vit qu'en mémoire : elle disparaît à la fermeture de la page.
// Si l'élève le demande, elle est gardée chiffrée (AES-GCM, code dérivé par PBKDF2). Le stockage du navigateur n'est pas un coffre-fort : sans code, rien n'y est écrit.
import * as store from '../core/store.js';
const mem = new Map(), enc = new TextEncoder(), b64 = u => btoa(String.fromCharCode(...u)), unb = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const derive = async (code, salt) => crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
const locks = () => store.state.ai?.locks || {};
export const get = id => mem.get(id) || '', has = id => mem.has(id), hold = (id, key) => { if (key) mem.set(id, key); else mem.delete(id); };
export const locked = id => !!locks()[id], waiting = () => Object.keys(locks()).filter(id => !mem.has(id));
export function forget(id) { mem.delete(id); if (store.state.ai?.locks) delete store.state.ai.locks[id]; store.changed(); }
export async function lock(id, code) { if ((code || '').length < 8) throw new Error('Choisis un code d’au moins 8 signes.'); if (!mem.has(id)) throw new Error('Il n’y a pas de clé à garder.'); const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(id) }, await derive(code, salt), enc.encode(mem.get(id)))); (store.state.ai.locks ??= {})[id] = { salt: b64(salt), iv: b64(iv), data: b64(data) }; store.changed(); }
export async function unlock(code) { const open = []; for (const id of waiting()) { const l = locks()[id]; try { mem.set(id, new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb(l.iv), additionalData: enc.encode(id) }, await derive(code, unb(l.salt)), unb(l.data)))); open.push(id); } catch {} } return open; }
export const wipe = () => mem.clear();
