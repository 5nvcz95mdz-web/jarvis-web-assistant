// Fabrique une fois les documents de test, avant de lancer les fichiers en parallèle.
import { launch } from './kit.mjs'; import { make } from './fixtures.mjs'; const b = await launch(); await make(b); await b.close();
