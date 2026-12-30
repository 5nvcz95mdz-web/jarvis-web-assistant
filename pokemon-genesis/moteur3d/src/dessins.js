// Dessins de Genesis : couleur moyenne des matières, place des images dressées dans leur planche, palettes. Fichier produit par outils/textures3d.py.
import dessins from '../ressources/dessins.json';
export const D = dessins;
const lum = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
export const clarte = c => c === 30 ? .8 : lum(D.sols[c] ?? [1, 1, 1]);                       // clarté (linéaire) d'une matière
export const couleur = c => D.sols[c].map(v => Math.round(255 * v ** (1 / 2.2)));             // couleur moyenne, telle qu'on la voit
