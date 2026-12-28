import { level } from '../core/levels.js';
// Le cours d'exemple suit le niveau. Il est signalé comme exemple et se supprime comme un autre.
const DEMO = {
  primaire: ['Le cycle de l’eau', 'Sciences', `Le cycle de l’eau
L’évaporation est le passage de l’eau liquide à l’état de vapeur. Le Soleil chauffe la mer, donc une partie de l’eau s’évapore.
La condensation est le passage de la vapeur d’eau à l’état liquide. En montant, la vapeur refroidit, donc elle forme de petites gouttes. Ces gouttes forment les nuages.
Les précipitations sont l’eau qui tombe des nuages. Par exemple, la pluie, la neige et la grêle sont des précipitations.
Le ruissellement est l’écoulement de l’eau à la surface du sol. Il conduit l’eau vers les rivières, puis vers la mer.
L’infiltration est l’entrée de l’eau dans le sol. Elle remplit les nappes souterraines.
Une nappe souterraine est une réserve d’eau située dans le sol.`],
  college: ['La photosynthèse', 'SVT', `La photosynthèse
La photosynthèse est le processus par lequel les plantes vertes fabriquent leur matière organique à partir de lumière, d’eau et de dioxyde de carbone. Elle libère du dioxygène.
Un chloroplaste est la partie de la cellule végétale où se déroule la photosynthèse. Les chloroplastes contiennent de la chlorophylle.
La chlorophylle est un pigment vert qui capte la lumière.
Un stomate est une petite ouverture à la surface de la feuille. Les stomates laissent entrer le dioxyde de carbone.
La sève brute est un liquide composé d’eau et de sels minéraux. Elle monte des racines vers les feuilles.
La sève élaborée est un liquide riche en sucres. Elle circule des feuilles vers tous les organes de la plante.
La nuit, la plante ne reçoit pas de lumière, donc la photosynthèse s’arrête. La respiration, elle, continue jour et nuit.`],
  sup: ['Le débit cardiaque', 'Physiologie', `Le débit cardiaque
Le débit cardiaque est le volume de sang éjecté par chaque ventricule en une minute. Au repos, il est d’environ 5 litres par minute chez l’adulte.
Dc = Fc × VES
La fréquence cardiaque est le nombre de battements du cœur par minute.
Le volume d’éjection systolique est le volume de sang éjecté par un ventricule à chaque battement.
La précharge est le degré d’étirement des fibres musculaires du ventricule à la fin de la diastole. Une hausse du retour veineux augmente la précharge, donc le volume d’éjection systolique augmente.
La postcharge est la résistance que le ventricule doit vaincre pour éjecter le sang. Une hausse de la pression artérielle augmente la postcharge.
La contractilité est la force de contraction du muscle cardiaque, indépendamment de la précharge et de la postcharge.
La diastole est la phase de relâchement et de remplissage du cœur. La systole est la phase de contraction et d’éjection.`],
};
// Le texte d'exemple du niveau de l'élève : [titre, matière, texte].
export const demoFor = id => { const b = level(id).band; return DEMO[b === 'primaire' ? 'primaire' : b === 'sup' || b === 'sante' ? 'sup' : 'college']; };
