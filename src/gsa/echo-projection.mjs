import {orientations} from './visual-axes.mjs';
import {decodeChronology} from './echo-apparatus.mjs';
import {openings,exposed} from './joint-tick.mjs';

const transmission={laws:['transmission'],coherences:['C04','C08','C13','C24'],onCredit:true};
const timing={laws:['retrigger'],coherences:['C08','C10','C12','C23'],onCredit:true};
const service={laws:['bridge'],coherences:['C09','C21','C26','C28'],onCredit:true};
export const bar=(g,spent,rate)=>Math.min(g.bar,Math.max(0,g.width-Math.floor(spent/rate)));

function pulses(m,n){
  const {g,point}=m;
  if(!n.film?.length)return;
  return g.portals.filter(t=>{
    const {x,y}=g.nodes.get(t.a),b=g.nodes.get(t.b);
    const h=g.actor.w>>1,ink=g.rows[y][x-h-1];
    const cx=(x+b.x)/2,cy=(y+b.y)/2;
    // Read the illuminated bridge between the frames, independently
    // of a passenger. An unused activation is still a real event.
    for(let i=-h;i<=h;i++)for(let j=-h;j<=h;j++){
      const [u,v]=point([cx+i,cy+j]);
      if(n.film.some(r=>r[v]?.[u]===ink))return true;
    }
    return false;
  }).map(t=>t.pad).sort();
}
export function readClock(m,n,w,phase){
  const rows=w?n.film?.at(-2):n.rows;
  if(!rows)return;
  const local=orientations(rows,m.basis).next().value.local;
  const v=decodeChronology(m.g,local);
  if(v)return {...v,pulses:phase?undefined:pulses(m,n)};
}
export function clockQuestions(m,e){
  const {g}=m,t=e.s;
  const q=[
    {...transmission,relation:'active-slot',expect:t.histories.length,read:o=>o?.phase,
      rival:'a rewind always discards the past or an empty recording advances the slot'},
    {...transmission,relation:'active-position',expect:t.p,read:o=>o?.actor,
      rival:'blocked commands wait for help or frames always teleport'},
    {...transmission,relation:'visible-replays',expect:exposed(t),read:o=>o?.echoes,
      rival:'a replay vanishes at its endpoint, or two overlapping bodies have become one'},
    {...timing,relation:'displaced-obstacles',expect:openings(g,t),read:o=>o?.moved,
      rival:'a plate is a permanent key or an unlocked obstacle disappears entirely'},
    {...service,relation:'official-completion',expect:e.won,read:(_o,_n,w)=>w,
      rival:'a replay can finish for the active actor, or opening the last gate suffices'}
  ];
  if(g.other)q.push({...service,relation:'independent-actor',expect:t.q??'absent',read:o=>o?.other,
    rival:'the remote actor follows the input, survives closure or reappears on reopening'});
  if(g.portals.length&&e.d!==5)q.push({...timing,relation:'bridge-signals',expect:(e.pulses??[]).slice().sort(),
    read:o=>o?.pulses,rival:'activation is permanent, or suppressed when no passenger arrives'});
  const shown=[...new Set(m.rates.map(r=>bar(g,m.spent+1,r)))];
  if(shown.length)q.push({...timing,relation:'command-debit',expect:shown,read:o=>o?.shown,
    compare:(a,v)=>v.includes(a),rival:'rewinding restores the reserve or only movement costs a command'});
  return q;
}
