// Adaptation du banc de recherche. Les règles d'admission et les constats
// avant et après chaque geste restent ceux du moteur SIC.
export function brancher(url, edit) {
  if (url.endsWith('/ss10/construction.mjs')) {
    edit(
      'scene,shape,memory:h.transfer,o,encode,toAxis,remaining',
      'scene,shape,memory:h.transfer,o,encode,toAxis,remaining,reflectors:relayReflectors(scene)',
    );
    edit(
      'field.construction&&field.goals.includes(id)',
      'field.construction&&(field.goals.includes(id)||field.révision&&field.plate===id)',
    );
    edit(
      'globalThis.construction = (input) => construire(input, mode, signaler);',
      'globalThis.construction = (input) => globalThis.arbitre(input) ?? construire(input, mode, signaler);',
    );
  }
}
