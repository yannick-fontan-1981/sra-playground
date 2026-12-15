import { expectationFor } from './expected-coherences.ts';
import { review } from './inner-voice-common.ts';

export type Terrain = { wall: number; floor: number; visible: number[]; rim: number[] };
export type Access = { source: string; control: number; site: number; signature: string; terrain: Terrain };

// A traversable-looking patch is a hypothesis. A crossing is a distinct test.
// The caller measures both reference colours in the current scene.
export function terrainChange(t: Terrain, left: number[], right: number[]) {
  const { wall, floor, visible, rim } = t;
  if (
    wall === floor ||
    wall < 0 ||
    floor < 0 ||
    !visible.length ||
    !rim.length ||
    left.length !== right.length ||
    [...visible, ...rim].some(
      (i) => left[i] === undefined || right[i] === undefined || left[i]! < 0 || right[i]! < 0,
    ) ||
    !rim.every((i) => left[i] === right[i])
  )
    return;
  const change = (from: number, to: number) => visible.every((i) => left[i] === from && right[i] === to);
  if (change(wall, floor)) return 'opening';
  if (change(floor, wall)) return 'closing';
}
export function dependency(a: Access) {
  const c = String(a.control),
    p = String(a.site);
  const markers = [
    ['marque', c, a.signature],
    ['marque', p, a.signature],
  ];
  if (!expectationFor('C01', a.source, ...markers)) return;
  return expectationFor('C08', a.source, ['commande', c], ['variable', p], ...markers);
}
export function interpretPassage(
  a: Access,
  before: string,
  after: string,
  left: number[],
  right: number[],
  contact: boolean,
) {
  if (!before || !after || before === after || !contact || !dependency(a)) return;
  const event = terrainChange(a.terrain, left, right);
  if (!event) return;
  const c = String(a.control),
    p = String(a.site);
  const input = event === 'opening' ? 'occupy/' : 'release/';
  const cause = expectationFor('C11', after, ['intervention', input + c, before], ['changement', p, before]);
  if (!cause) return;
  if (event === 'closing') return { event, before, after, cause };
  const maintain = expectationFor(
    'C25',
    after,
    ['actif', p],
    ['actif', c],
    ['libérable', c],
    ['indiceLien', c, p],
  );
  const tryEntry = expectationFor(
    'C13',
    after,
    ['disponible', 'enter/' + p],
    ['prévoit', 'passage', 'enter/' + p, 'moved'],
    ['prévoit', 'display', 'enter/' + p, 'blocked'],
  );
  const compose = expectationFor('C21', after, ['produit', input + c, p], ['requiert', 'enter/' + p, p]);
  if (maintain && tryEntry && compose) return { event, before, after, cause, maintain, tryEntry, compose };
}
export function checkPassage(
  supported: boolean,
  open: boolean | null,
  attempted: boolean,
  entered: boolean | null,
) {
  return review({
    premises: { supported },
    claims: [
      { id: 'persistence', needs: ['supported'], tested: !attempted, witness: open },
      { id: 'entry', needs: ['supported'], tested: attempted, witness: entered },
    ],
    goal: attempted ? 'entry' : 'persistence',
    boundary: true,
    handled: false,
  });
}
