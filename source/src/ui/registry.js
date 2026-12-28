export const views = {}, actions = {}, leave = []; // chaque écran s'enregistre ici ; « leave » coupe audio, minuteurs, etc.
export const hooks = []; // appelés après chaque affichage
// Signaux : un geste réel vient d'avoir lieu (une lecture lancée, un passage ouvert). Les visites guidées les écoutent, rien d'autre n'en dépend.
const ears = new Set(); export const signal = (name, data) => ears.forEach(f => f(name, data)), onSignal = f => ears.add(f);
