// Une erreur technique ne s'affiche jamais telle quelle : ce qui se passe, ce qui est sauf, quoi faire, et le guide qui va avec.
export function explain(e) {
  const n = e?.name || '', m = String(e?.message || e || '');
  if (e?.why) return { t: [e.why, e.fix].filter(Boolean).join(' ') }; // refus déjà écrit pour l'élève, voir document/kind.js
  if (/Quota/i.test(n + m) || /no space|disk.?full/i.test(m)) return { t: 'Il n’y a plus de place sur cet appareil. Ce qui est déjà enregistré reste là.', to: 'aide--probleme--place' };
  if (n === 'NotAllowedError' || n === 'SecurityError') return { t: 'L’appareil a refusé l’autorisation. Tu peux la donner dans ses réglages.', to: 'aide--probleme--micro' };
  if (n === 'NotFoundError' && /device|source/i.test(m)) return { t: 'Aucun micro ni appareil photo trouvé.', to: 'aide--probleme--micro' };
  if (n === 'RangeError' || /memory|allocation|out of bounds/i.test(m)) return { t: 'Ce fichier est trop gros pour la mémoire de cet appareil. Essaie de le partager en deux.', to: 'aide--probleme--lent' };
  if (/Ressource absente|Failed to fetch|NetworkError|Load failed/i.test(m)) return { t: 'Une partie du programme n’est pas encore sur cet appareil. Ouvre l’app une fois avec le wifi.', to: 'aide--probleme--wifi' };
  if (/password/i.test(n + m)) return { t: 'Ce document est protégé par un mot de passe. Enregistre-le sans mot de passe, puis réessaie.', to: 'aide--pdf' };
  if (/InvalidPDF|Invalid PDF|bad XRef/i.test(n + m)) return { t: 'Ce PDF est abîmé ou incomplet. Ouvre-le dans une autre app et enregistre-le de nouveau.', to: 'aide--pdf' };
  // Nos propres messages sont déjà écrits pour l'élève : phrase en français, sans code ni nom technique.
  if (e?.constructor === Error && /^[A-ZÀ-Ý«][^{}<>_=]{8,220}$/.test(m) && !/[a-z][A-Z]/.test(m.replace(/i(Phone|Pad)|LibreOffice|PowerPoint/g, '')) && !/\b(undefined|null|is not|cannot|unexpected|error|failed|operation)\b/i.test(m)) return { t: m };
  return { t: 'Cette action n’a pas abouti. Tes données n’ont pas changé. Réessaie, puis ferme et rouvre l’app si cela recommence.', to: 'aide' };
}
