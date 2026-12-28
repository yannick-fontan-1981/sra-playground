// A glyph's appearance and its binding of roles are both significant.
// Keep multiplicity while discarding drawing order only in a stock.
import {encoded} from './collections.mjs';
export const roleKey=t=>encoded([t.form,t.roles]);
export const roleStock=terms=>terms.map(roleKey).sort();
