import Game from '../../../../src/games/hdl2/campaign.mjs';
import levels from '../../../../src/games/hdl2/levels.mjs';
import { m as previous } from '../rs11d/verify.mjs';
import { policy, startHandles, nextHandles, publicFrameHash } from '../rs11b/verify.mjs';
const { readHandleScene } = await import('../../../../src/sic/handle-observations.ts');
const g = new Game(levels.slice(5)),
  rows = g.render(),
  o = {
    observation_ref: 'boundary/' + (await publicFrameHash(rows)),
    level_epoch: 6,
    available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
  };
const scene = readHandleScene(rows, o.observation_ref, policy),
  m = startHandles(rows, o, policy, previous),
  p = m && nextHandles(m, rows, o, 80, policy);
console.log(
  JSON.stringify({
    hash: o.observation_ref,
    scene: scene && {
      actors: scene.actors,
      bodies: scene.bodies,
      goals: scene.goals,
      marks: scene.marks.map((t) => t.site),
      stations: scene.surfaces.map((t) => t.at),
    },
    known: Object.keys(previous.known),
    access: !!m?.access,
    first: p?.map((t) => t.input) ?? null,
  }),
);
