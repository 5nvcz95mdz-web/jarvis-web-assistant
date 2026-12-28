// Un adaptateur par format de service, tous avec le même contrat :
//   check(c)        demande gratuite qui prouve que la clé et l'adresse sont bonnes
//   models(j, c)    liste des modèles, avec les seules capacités que le service déclare
//   request(...)    prépare une question
//   read(d, acc)    lit un morceau de réponse : texte, quantités, raison d'arrêt
//   problem(s, j)   traduit une erreur en français
// Ajouter un service au format OpenAI ne demande qu'une ligne dans catalog.js.
const bare = u => u.replace(/\/$/, ''), num = x => x == null || x === '' || isNaN(+x) ? null : +x;
const text = c => typeof c === 'string' ? c : c.filter(x => x.type === 'text').map(x => x.text).join('\n');
const common = { 401: 'La clé est refusée. Vérifie que tu l’as copiée en entier.', 403: 'Ce compte n’a pas le droit d’utiliser ce modèle, ou ce pays n’est pas servi.', 404: 'Le modèle ou l’adresse est introuvable.', 408: 'Le service a mis trop de temps.', 413: 'La question est trop longue pour ce modèle.', 429: 'Trop de demandes d’un coup. Attends une minute.', 500: 'Le service est en panne. Réessaie plus tard.', 502: 'Le service est en panne. Réessaie plus tard.', 503: 'Le service est débordé. Réessaie plus tard.', 529: 'Le service est débordé. Réessaie plus tard.' };
const said = j => String(j?.error?.message || j?.message || (typeof j?.error === 'string' ? j.error : '') || '').slice(0, 300);
const base = { problem(s, j) { const m = said(j), code = j?.error?.code || j?.error?.type || ''; const credit = s === 402 || /insufficient_quota|billing_error/.test(code) || /credit balance|insufficient credits/i.test(m); return { text: credit ? 'Le compte n’a plus de crédit. Rien n’a été répondu.' : common[s] || `Le service a refusé la demande (code ${s}).`, detail: m, credit, key: s === 401 }; } };

export const openai = { ...base,
  headers: (c, key) => ({ 'Content-Type': 'application/json', ...(key ? { Authorization: 'Bearer ' + key } : {}) }),
  check: c => c.id === 'openrouter' ? bare(c.url) + '/key' : null,
  list: c => c.id === 'lmstudio' ? [bare(c.url).replace(/\/v1$/, '/api/v1') + '/models', bare(c.url) + '/models'] : [bare(c.url) + '/models'],
  // LM Studio et OpenRouter disent ce que chaque modèle sait faire ; OpenAI et le format commun ne donnent que des noms.
  models: j => (j.models && j.models[0]?.key ? j.models.filter(m => m.type === 'llm').map(m => ({ id: m.key, name: m.display_name || m.key, vision: m.capabilities?.vision ?? null, ctx: num(m.max_context_length) })) : (j.data || j.models || []).map(m => ({ id: m.id || m.name, name: m.name && m.id ? m.name : undefined, vision: m.architecture?.input_modalities ? m.architecture.input_modalities.includes('image') : null, ctx: num(m.context_length), ...(m.pricing ? { pin: num(m.pricing.prompt) == null ? null : num(m.pricing.prompt) * 1e6, pout: num(m.pricing.completion) == null ? null : num(m.pricing.completion) * 1e6 } : {}) }))).filter(m => m.id && !(m.pin < 0)),
  // Ollama répond modèle par modèle.
  detail: c => c.id === 'ollama' ? { url: bare(c.url).replace(/\/v1$/, '/api/show'), body: m => ({ model: m }), read: j => ({ vision: Array.isArray(j.capabilities) ? j.capabilities.includes('vision') : null }) } : null,
  request: (c, messages, o) => ({ url: bare(c.url) + '/chat/completions', body: { model: c.model, messages, stream: true, stream_options: { include_usage: true }, ...(c.id === 'openai' ? { max_completion_tokens: (o.max || 900) + (c.effort ? 1500 : 0), ...(c.effort ? { reasoning_effort: 'low' } : {}) } : { max_tokens: o.max || 900, temperature: o.temperature ?? .4 }) } }),
  read(d, a) { if (d.error) throw Object.assign(new Error('flux'), { body: d, status: +d.error.code || 500 }); const x = d.choices?.[0]; if (x?.delta?.content) a.text += x.delta.content; if (x?.finish_reason) a.stop = x.finish_reason === 'length' ? 'coupe' : x.finish_reason === 'content_filter' ? 'refus' : 'fin'; if (d.usage) { a.inp = d.usage.prompt_tokens; a.out = d.usage.completion_tokens; } },
};
export const claude = { ...base,
  headers: (c, key) => ({ 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true' }),
  check: () => null, list: c => [bare(c.url) + '/models?limit=100'], detail: () => null,
  models: j => (j.data || []).map(m => ({ id: m.id, name: m.display_name, vision: m.capabilities?.image_input?.supported ?? null, ctx: num(m.max_input_tokens), effort: m.capabilities?.effort?.supported ?? null })),
  // Ces modèles réfléchissent avant d'écrire, et cette réflexion compte dans la limite : on laisse de la place, avec un effort bas pour limiter le coût.
  request(c, messages, o) { const sys = messages.filter(m => m.role === 'system').map(m => text(m.content)).join('\n\n'); return { url: bare(c.url) + '/messages', body: { model: c.model, max_tokens: (o.max || 900) + 3000, stream: true, ...(sys ? { system: sys } : {}), ...(c.effort ? { output_config: { effort: 'low' } } : {}), messages: messages.filter(m => m.role !== 'system').map(m => ({ role: m.role, content: typeof m.content === 'string' ? m.content : m.content.map(x => { if (x.type !== 'image_url') return x; const [, type, data] = /^data:([^;]+);base64,(.+)$/s.exec(x.image_url.url) || []; return { type: 'image', source: { type: 'base64', media_type: type, data } }; }).sort((a, b) => (a.type === 'text') - (b.type === 'text')) })) } }; },
  read(d, a) { if (d.type === 'error') throw Object.assign(new Error('flux'), { body: d, status: { overloaded_error: 529, rate_limit_error: 429, authentication_error: 401 }[d.error?.type] || 500 }); if (d.type === 'message_start') { const u = d.message?.usage; if (u) a.inp = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0); } else if (d.type === 'content_block_delta' && d.delta?.type === 'text_delta') a.text += d.delta.text; else if (d.type === 'message_delta') { if (d.usage?.output_tokens != null) a.out = d.usage.output_tokens; const s = d.delta?.stop_reason; if (s) a.stop = s === 'refusal' ? 'refus' : s === 'max_tokens' ? 'coupe' : 'fin'; } },
};
export const adapters = { openai, claude };
// Découpe un flux « data: … » en objets. Une ligne coupée en deux attend sa suite.
export async function* events(body) { const rd = body.pipeThrough(new TextDecoderStream()).getReader(); let buf = ''; for (;;) { const { value, done } = await rd.read(); buf += done ? '\n' : value; const l = buf.split(/\r?\n/); buf = l.pop(); for (const x of l) { if (!x.startsWith('data:')) continue; const t = x.slice(5).trim(); if (!t || t === '[DONE]') continue; let d; try { d = JSON.parse(t); } catch { continue; } yield d; } if (done) return; } }
