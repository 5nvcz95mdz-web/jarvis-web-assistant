// Son : tampons courts enchaînés, avec un coussin réglé sur le retard réel de la page.
export class Son {
  constructor(jeu) { this.j = jeu; this.volume = .8; this.coussin = .05; this.trous = 0; }
  ouvrir() { if (!this.c) { const A = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!A) return; this.c = new A({ latencyHint: 'interactive' }); this.g = this.c.createGain(); this.g.connect(this.c.destination); this.regler(this.volume); this.j.N._n_frequence(this.c.sampleRate); this.t = 0; } if (this.c.state === 'suspended') this.c.resume(); }
  taire() { this.c?.suspend?.(); }
  // une boîte à musique, jouée à l'endroit ou à l'envers, par-dessus la musique qui s'efface : notes = [[demi-ton MIDI, durée en temps], …]
  boite(notes, { envers = false, temps = .34, force = .5 } = {}) {
    const c = this.c; if (!c || c.state !== 'running') return; const F = c.sampleRate, total = notes.reduce((s, n) => s + n[1], 0) * temps, N = Math.ceil((total + 1.4) * F), b = c.createBuffer(1, N, F), d = b.getChannelData(0); let t = 0; for (const [m, l] of notes) { const f = 440 * 2 ** ((m - 69) / 12) * 6.283185 / F, i0 = Math.floor(t * F), n = Math.min(N - i0, Math.floor(1.4 * F)); for (let i = 0; i < n; i++) { const e = Math.exp(-i / F * 3.6), a = Math.min(1, i / F / .003); d[i0 + i] += a * (Math.sin(f * i) * e * .5 + Math.sin(f * 2.99 * i) * e * e * e * .22 + Math.sin(f * 5.43 * i) * Math.exp(-i / F * 22) * .12); } t += l * temps; }
    if (envers) d.reverse(); const q = c.createBufferSource(), g = c.createGain(), v = this.volume * this.volume, x = c.currentTime, fin = N / F; g.gain.value = v * force; q.buffer = b; q.connect(g); g.connect(c.destination); q.start(); if (this.g) { this.g.gain.setTargetAtTime(v * .25, x, .25); this.g.gain.setTargetAtTime(v, x + fin * .85, .5); } return fin;
  }
  regler(v) { this.volume = v; if (this.g) this.g.gain.value = v * v; }
  envoyer(muet) { const s = this.j.son(), n = s.length >> 1; if (!this.c || this.c.state !== 'running' || !n) return; const t = this.c.currentTime; if (muet || this.t > t + this.coussin + .16) return; const b = this.c.createBuffer(2, n, this.c.sampleRate), g = b.getChannelData(0), d = b.getChannelData(1); for (let i = 0; i < n; i++) { g[i] = s[i * 2] / 32768; d[i] = s[i * 2 + 1] / 32768; } const q = this.c.createBufferSource(); q.buffer = b; q.connect(this.g); if (this.t < t + .004) { if (this.t) { this.trous++; this.coussin = Math.min(.17, this.coussin * 1.3); } this.t = t + this.coussin; } q.start(this.t); this.t += n / this.c.sampleRate; }
}
