// Son : tampons courts enchaînés, avec un coussin réglé sur le retard réel de la page.
export class Son {
  constructor(jeu) { this.j = jeu; this.volume = .8; }
  ouvrir() { if (!this.c) { const A = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!A) return; this.c = new A({ latencyHint: 'interactive' }); this.g = this.c.createGain(); this.g.connect(this.c.destination); this.regler(this.volume); this.j.N._n_frequence(this.c.sampleRate); this.t = 0; } if (this.c.state === 'suspended') this.c.resume(); }
  regler(v) { this.volume = v; if (this.g) this.g.gain.value = v * v; }
  envoyer(muet) { const s = this.j.son(), n = s.length >> 1; if (!this.c || this.c.state !== 'running' || !n) return; const t = this.c.currentTime; if (muet || this.t > t + .22) return; const b = this.c.createBuffer(2, n, this.c.sampleRate), g = b.getChannelData(0), d = b.getChannelData(1); for (let i = 0; i < n; i++) { g[i] = s[i * 2] / 32768; d[i] = s[i * 2 + 1] / 32768; } const q = this.c.createBufferSource(); q.buffer = b; q.connect(this.g); if (this.t < t + .01) this.t = t + .055; q.start(this.t); this.t += n / this.c.sampleRate; }
}
