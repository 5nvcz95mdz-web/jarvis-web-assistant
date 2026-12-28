// Surveillance locale : toute requête ou tentative bloquée vers l'extérieur est comptée et affichée dans Réglages.
const own = u => /^(blob:|data:|about:)/.test(u) || u.startsWith(location.origin + '/') && location.protocol !== 'file:' || u.startsWith('file:');
const seen = [], host = u => { try { return new URL(u).host; } catch { return u; } };
// Une tentative bloquée par la page apparaît aussi dans la liste des ressources : on la retire pour ne compter que ce qui est vraiment parti.
export const net = { blocked: [], since: Date.now(), get external() { const b = net.blocked.map(host); return seen.filter(h => { const i = b.indexOf(h); if (i < 0) return true; b.splice(i, 1); return false; }); } };
try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!own(e.name)) seen.push(host(e.name)); }).observe({ type: 'resource', buffered: true }); } catch {}
document.addEventListener('securitypolicyviolation', e => { if (/^https?:|^wss?:/.test(e.blockedURI)) net.blocked.push(e.blockedURI); });
