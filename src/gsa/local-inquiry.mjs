// Partial perception can ask one question without requiring a goal, a
// calibrated grid or a route. Keep the candidate origins until the return.
import { landingReader, samePoint } from './landing-reader.mjs';
import { landingEvidence, usefulProbes } from './landing-hypotheses.mjs';

const { geometry } = landingReader();
const inside = (rows, [x,y]) => Number.isInteger(rows[y]?.[x]);
const value = (rows, [x,y]) => rows[y][x];

export function probeChoices(rows, hypotheses, selectable) {
  const options = new Map();
  for (const h of hypotheses) {
    if (samePoint(h.site,h.anchor) || !inside(rows,h.site) || !inside(rows,h.anchor)) continue;
    const target = selectable ? h.anchor : h.site;
    const key = target.join();
    if (!options.has(key)) options.set(key, {
      target, origins: [], sites: [], admissible: true, predictions: ['no local response'],
    });
    const option = options.get(key);
    if (!option.origins.some(p=>samePoint(p,h.anchor))) {
      option.origins.push(h.anchor);
      option.predictions.push((selectable ? 'select ' : 'move from ') + h.anchor.join());
    }
    if (!option.sites.some(p=>samePoint(p,h.site))) option.sites.push(h.site);
  }
  return usefulProbes([...options.values()]).sort((a,b) =>
    b.origins.length - a.origins.length || b.sites.length - a.sites.length);
}

// Only a unique departure and a matching arrival on a stable background
// count as motion. A changed selection or a timer is not a displacement.
export function probeReturn(before, after, option, selectable) {
  if (before.length!==after.length || before.some((r,y)=>r.length!==after[y].length)) return 'unresolved';
  const changed = p => value(before,p)!==value(after,p);
  const target = option.target;
  if (selectable) {
    const [x,y] = target;
    const local = [[x,y],[x-1,y],[x+1,y],[x,y-1],[x,y+1]].some(p=>inside(before,p)&&changed(p));
    return local ? 'local-change' : 'no-local-change';
  }
  const departures = option.origins.filter(changed);
  if (departures.length!==1 || !changed(target)) return 'unresolved';
  const origin=departures[0];
  // A distinct unchanged landmark and a conserved token count guard
  // against interpreting a repaint or a moving status bar as a move.
  const ink=value(before,origin);
  const amount=rows=>rows.reduce((n,row)=>n+row.filter(x=>x===ink).length,0);
  const referenceStable=amount(before)===amount(after) && before.some((row,y)=>row.some((v,x)=>
    v===after[y][x] && v!==ink && v!==value(before,target)));
  const evidence=landingEvidence({origin,destination:target,referenceStable,departed:true,
    arrived:value(before,origin)===value(after,target) && value(before,origin)!==value(after,origin)});
  return evidence.observedOffset ? 'motion' : 'unresolved';
}

export class LocalInquiry {
  constructor() { this.boundary(); }
  boundary() {
    this.examined = new Set();
    this.tested = new Set();
  }
  propose(b) {
    if (!b.o.available_action_refs.includes('ACTION6') || b.left<1 ||
        this.tested.size>=2 || this.examined.has(b.o.frame_hash)) return;
    this.examined.add(b.o.frame_hash);
    const selectable=b.o.available_action_refs.some(x=>/^ACTION[1-4]$/.test(x));
    const options=probeChoices(b.rows,geometry(b.rows,1),selectable);
    const choice=options.find(o=>!this.tested.has(o.target.join()));
    if (!choice) return;
    const [x,y]=choice.target;
    return {
      command:{action_ref:'ACTION6',data:{x,y}}, rule:selectable?'probe-focus':'probe-motion',
      cost:1, support:1, operations:['R02'],
      induction:{origins:choice.origins,sites:choice.sites,predictions:choice.predictions},
      test:next=>{
        this.tested.add(choice.target.join());
        const outcome=probeReturn(b.rows,next.rows,choice,selectable);
        if (outcome==='motion') return true;
        if (outcome==='no-local-change'||b.o.frame_hash===next.o.frame_hash) return false;
        return undefined;
      },
    };
  }
}
