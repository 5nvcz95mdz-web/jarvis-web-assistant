// Réglages de départ par niveau. Ce ne sont pas des normes : la séance s'ajuste ensuite aux résultats et à la fatigue déclarée.
export const LEVELS = [
  ['cp', 'CP', 'primaire', 10, 4], ['ce1', 'CE1', 'primaire', 10, 4], ['ce2', 'CE2', 'primaire', 12, 4], ['cm1', 'CM1', 'primaire', 15, 5], ['cm2', 'CM2', 'primaire', 15, 5],
  ['6e', '6e', 'college', 20, 5], ['5e', '5e', 'college', 20, 5], ['4e', '4e', 'college', 20, 5], ['3e', '3e', 'college', 25, 5],
  ['2nde', 'Seconde', 'lycee', 25, 5], ['1re', 'Première', 'lycee', 25, 5], ['tle', 'Terminale', 'lycee', 25, 5],
  ['bts', 'BTS, BUT', 'sup', 30, 6], ['licence', 'Licence', 'sup', 30, 6], ['master', 'Master', 'sup', 35, 7], ['prepa', 'Prépa', 'sup', 35, 7],
  ['pass', 'Médecine, PASS ou L.AS', 'sante', 30, 6], ['med', 'Médecine, 2e à 6e année', 'sante', 35, 7], ['sante', 'Autres études de santé', 'sante', 30, 6], ['adulte', 'Formation adulte', 'sup', 25, 5],
].map(([id, name, band, work, rest]) => ({ id, name, band, work, rest }));
export const level = id => LEVELS.find(l => l.id === id) || LEVELS[11];
export const BANDS = {
  primaire: { newPerDay: 4, retention: .9, choices: 3, exam: ['qcm', 'trou', 'calcul'], sleep: '9 à 12 heures', guide: 'Avec un adulte à côté : questions courtes, beaucoup d’indices, réussite élevée.' },
  college: { newPerDay: 7, retention: .9, choices: 4, exam: ['qcm', 'trou', 'ouverte', 'calcul'], sleep: '8 à 10 heures (9 à 12 avant 13 ans)', guide: 'Se tester souvent, avec correction tout de suite après l’essai.' },
  lycee: { newPerDay: 10, retention: .9, choices: 4, exam: ['ouverte', 'qcm', 'pourquoi', 'trou'], sleep: '8 à 10 heures', guide: 'Rappel libre, explication avec tes mots et mélange des chapitres.' },
  sup: { newPerDay: 15, retention: .9, choices: 4, exam: ['ouverte', 'pourquoi', 'qcm', 'cas'], sleep: 'au moins 7 heures', guide: 'Rappel espacé, liens entre notions et entraînement au format du partiel.' },
  sante: { newPerDay: 25, retention: .9, choices: 5, exam: ['qrm', 'qcm', 'ouverte', 'trou'], sleep: 'au moins 7 heures', guide: 'Gros volume : cartes espacées chaque jour, puis questions à réponses multiples mélangées.' },
};
export const bandOf = id => BANDS[level(id).band];
