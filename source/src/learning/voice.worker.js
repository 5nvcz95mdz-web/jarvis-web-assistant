import mespeak from 'mespeak'; import config from 'mespeak/src/mespeak_config.json'; import fr from 'mespeak/voices/fr.json';
mespeak.loadConfig(config); mespeak.loadVoice(fr);
self.onmessage = e => { const { id, text, who, speed } = e.data; try { const wav = mespeak.speak(text, { rawdata: 'ArrayBuffer', speed, pitch: who ? 62 : 40, variant: who ? 'f2' : 'm3', wordgap: 1 }); if (!wav) throw new Error('synthèse impossible'); self.postMessage({ id, wav }, [wav]); } catch (x) { self.postMessage({ id, error: String(x.message || x) }); } };
