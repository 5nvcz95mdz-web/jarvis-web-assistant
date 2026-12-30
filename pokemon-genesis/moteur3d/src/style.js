// Le cadre au pixel commun à tous les menus : coins en escalier, anneau de couleur, trait sombre. Aucune image, aucun arrondi, aucun flou.
export const fen = (f, a, t, avant = '') => `background:${f};box-shadow:${avant}0 0 0 1u ${a},2u 0 0 0 ${a},-2u 0 0 0 ${a},0 2u 0 0 ${a},0 -2u 0 0 ${a},2u 0 0 1u ${t},-2u 0 0 1u ${t},0 2u 0 1u ${t},0 -2u 0 1u ${t}`;
export const ombre = c => `text-shadow:1u 0 0 ${c},0 1u 0 ${c},1u 1u 0 ${c}`;
export const POLICE = '16u/16u Genesis,"DejaVu Sans Mono",ui-monospace,Menlo,Consolas,monospace';
export const fines = h => h.replace(/« /g, '«\u00a0').replace(/ ([»:;?!])/g, '\u00a0$1'); // espaces insécables du français
