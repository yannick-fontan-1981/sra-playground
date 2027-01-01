// Link the measured displacement to a provisional pair of roles.
// A returning command has no special execution rights or free credit.
import {generation} from './generation.mjs';
import {decideTransfer} from './transfer-search.mjs';
import {coincide,relocate,feature} from './effect-observation.mjs';

export function layeredOffers(x,r,menu,remaining,cost){
  const h=x.law,z=h.layers,t={expanded:0,resumed:0};
  const out={offers:[],refusals:[],eligible:1,attempts:[t]};
  const p=decideTransfer(z,menu,remaining,cost,x.options,t);
  if(!p){
    out.refusals.push({reason:t.stop||'no-achievable-transmission'});
    return out;
  }
  const steps=p.commands.map(d=>({d})),a={mode:h.mode,from:h.focus.at,
    destination:z.points[p.next.to],expected:z.points[p.pair[0]],after:1,
    probe:p.probe,inquiry:p.inquiry,observation:p.observation,
    coupled:{original:z.live.map(i=>z.points[i]),predicted:p.pair.map(i=>z.points[i])},
    alternative:['solidary-motion','independent-motion','residual-change','silent']};
  const basis={id:r.id,signal:p.observation,from:a.from,to:a.destination,observed:h.observations,
    suppliedBy:'replacement-of-departure'};
  out.offers.push({ref:r.ref,scope:[r.id],effect:r.law.effect,steps,
    basis:[basis],done:[[]],earliest:1,exposure:1,sideEffects:['loss-of-access','unverified-control'],
    info:[],uses:a,revalidated:!!t.resumed});
  x.projections.push({command:steps[0],prediction:{...a,pair:p.pair,next:p.next},signal:p.observation});
  return out;
}

function changed(before,after,cost){
  const width=before[0].length;
  if(before.length!==after.length||width!==after[0].length)return;
  if(!cost.spend('comparisons',width*before.length))return;
  for(let y=0;y<before.length;y++)
    for(let x=0;x<width;x++)if(before[y][x]!==after[y][x])return true;
  return false;
}

export function confirmLayers(h,after,a,cost){
  const g=generation(cost,'identity-after-transfer'),z=h.layers;
  const revision={assumed:a.observation,prior:a.coupled.original,expected:a.coupled.predicted};
  const out={work:g.stats,revision};
  const fail=stop=>{z.rejected=true;return {...out,status:'unmeasured',stop}};
  if(!g.spend('inspected',h.seen.length+z.established.length+1))return fail('capacity');
  const s=relocate(z.rear,after,g),t=relocate(z.front,after,g);
  if(!s||!t)return fail('incomplete-identity');
  const restoring=a.observation==='recover-state';
  const diff=restoring?changed(z.reference,after.rows,g):null;
  if(restoring&&diff===undefined)return fail('unverified-restoration');
  out.actual={from:h.focus.at,to:s.to,other:t.to,...restoring&&{sameFrame:!diff}};
  if(diff||!coincide(s.to,a.expected)||!coincide(t.to,a.coupled.predicted[1])){
    z.rejected=true;
    return {...out,status:'contradicted',stop:'joint-projection-refuted'};
  }
  z.tests++;
  z.matched++;
  delete z.reference;
  if(!z.established.includes(a.observation))z.established.push(a.observation);
  z.live=a.pair;
  z.pending=a.next;
  z.rear=feature(after.label(s.point));z.front=feature(after.label(t.point));
  h.from=h.focus.at;h.observations++;h.focus=h.mark=z.rear;h.box=h.focus.box;
  h.seen.push(h.focus.at);
  revision.next='revalidate-both-positions';
  return {...out,status:'confirmed'};
}
