import { canonical } from '../logos-engine/canonical.ts';
import type { NativeCommand, NativeRows } from '../logos-engine/v6-native-types.ts';
import { compose, type Transformation } from './algebra/transitions.ts';
import type { Fields, Scalar } from './algebra/terms.ts';
import { advance, offeredControls, type Belief, type Scene } from './conditional-choice.ts';
import { axes } from './handle-observations.ts';
import { occupied } from './handle-passages.ts';
import type { HandleStep, HandleStudy, Pose } from './handle-study.ts';
import { stateOf } from './handle-circuit.ts';
import { pad } from './handle-access.ts';
import { predictions } from './pressure-hypotheses.ts';

export const counters = (scene: Scene) => ({
  energy: scene.energy, ...Object.fromEntries(scene.values.map((v,i) => ['value/'+i,v])),
  ...Object.fromEntries(offeredControls(scene).map(key => [key,true])),
});

// Keep the initial catalogue. Consuming a control removes its column, so
// subsequent operations cannot reuse it even if the display is renumbered.
export function projectCounters(source: string, scene: Scene, belief: Belief, actions: readonly NativeCommand[]) {
  const controls = offeredControls(scene);
  const remaining = new Set(controls);
  const operations = actions.map((command,i): Transformation => {
    const input = command.action_ref + ':' + command.data.x + ',' + command.data.y;
    const index = controls.indexOf(input);
    remaining.delete(input);
    return {
      input: canonical(command), when: { [input]:true, energy:scene.energy-i },
      evidence:[source,...belief.proof], preserve:[...remaining],
      effects(before) {
        if (index < 0 || Number(before.energy) <= 0) return [];
        const values = scene.values.map((_,j) => Number(before['value/'+j]));
        return belief.models.map(m => {
          const next = advance(scene,values,index,m);
          return { energy:Number(before.energy)-1, ...Object.fromEntries(next.map((v,j) => ['value/'+j,v])) };
        });
      },
    };
  });
  return compose(source,counters(scene),operations,16);
}

const positions = (p: Pose): Fields => ({
  active:p.active,
  ...Object.fromEntries(p.actors.map((v,i) => ['actor/'+i,v])),
  ...Object.fromEntries(p.bodies.map((v,i) => ['body/'+i,v])),
});

function projectedPose(template: Pose, values: Fields): Pose {
  return {active:Number(values.active),
    actors:template.actors.map((_,i) => Number(values['actor/'+i])),
    bodies:template.bodies.map((_,i) => Number(values['body/'+i]))};
}

function exposed(study: HandleStudy, pose: Pose) {
  const access = study.access, circuit = access?.circuit;
  if (!access || !circuit) return [];
  return [{site:access.link.site, group:circuit.group}, ...(circuit.peers ?? [])]
    .filter(({site}) => !occupied(pose,site));
}

// The specialist identifies the moving group. Reapply its displacement
// from the projected positions, then evaluate each uncovered gate separately.
export function projectHandles(source: string, study: HandleStudy, rows: NativeRows,
  path: readonly HandleStep[], actions: readonly NativeCommand[]) {
  const operations = path.map((s,i): Transformation => {
    const when = positions(s.before), target = positions(s.after);
    const moving = Object.keys(when).filter(k => k !== 'active' && when[k] !== target[k]);
    const delta = axes[study.commands.indexOf(s.input)];
    const entered = exposed(study,s.before).filter(({site}) => occupied(s.after,site));
    const gates = exposed(study,s.after);
    return {
      input:canonical(actions[i]),
      when:{...when,...Object.fromEntries(entered.map(({site}) => ['gate/'+site,true]))},
      preserve:Object.keys(when).filter(k => k !== 'active' && !moving.includes(k)),
      evidence:[source,...s.proofs,...[...entered,...gates].flatMap(g => g.group.proofs)],
      effects(before) {
        if (!s.selection && s.input !== actions[i]?.action_ref) return [];
        if ([...entered,...gates].some(({group}) => !group.proofs.length)) return [];
        const change: Record<string,Scalar> = {active:s.after.active};
        for (const key of moving) {
          if (delta === undefined || s.selection) return [];
          change[key] = Number(before[key])+delta;
        }
        const next = projectedPose(s.before,{...before,...change});
        for (const {site,group} of gates) {
          const answers = predictions(group,stateOf(next));
          if (!answers.length) return [];
          const key = 'gate/'+site;
          if (answers.some(a => a.outcome !== answers[0]!.outcome))
            return answers.map(a => ({...change,[key]:a.outcome === 'open'}));
          change[key] = answers[0]!.outcome === 'open';
        }
        return [change];
      },
    };
  });
  return compose(source,observedHandles(study,study.pose,rows),operations,16);
}

// Position checks belong to handleCheck, which can recognise occluded
// sprites. Only add surface readings that are actually visible.
export function observedHandles(study: HandleStudy, verified: Pose, rows: NativeRows) {
  const measured: Record<string,Scalar> = {...positions(verified)};
  for (const {site} of exposed(study,verified)) {
    const open = pad(study,rows,site);
    if (open !== null) measured['gate/'+site] = open;
  }
  return measured;
}
