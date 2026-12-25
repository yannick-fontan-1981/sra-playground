import {orientations} from './visual-axes.mjs';
import {lamps,litMotifs,arrangement,locateBody,tile} from './inscribed-network.mjs';
import {population,open} from './network-reach.mjs';
const passage={laws:['passage'],coherences:['C05','C13','C16'],onCredit:true};
const acquired={laws:['credit'],coherences:['C07','C10','C14'],onCredit:true};
const version={laws:['conditional'],coherences:['C11','C12','C17','C26'],onCredit:true};
const access={laws:['bridge'],coherences:['C05','C09','C21'],onCredit:true};
const local=(m,r)=>orientations(r,m.basis).next().value.local;
export function sampleNetwork(m,b,n,credit){
  const {g,state:s}=m;
  const r=credit?n.film?.[1]:n.rows;
  if(!r)return;
  const rows=local(m,r),net=arrangement(g,rows),body=locateBody(g,rows);
  const flags=lamps(g,rows);
  const moved=body&&body.at!==s.at;
  const goal=tile(g,rows,g.goal).stamp!==g.closed;
  const rewired=net&&net.name!==s.net.name;
  let pair;
  if(n.film?.length>=4&&!credit){
    // Use the two flashes to identify the actual endpoints. They may
    // already bear the symbols of the *next* network in those images.
    const middle=local(m,n.film[2]),enter=local(m,n.film[1]);
    const touched=g.ends.filter(i=>tile(g,middle,i).stamp!==tile(g,rows,i).stamp);
    const first=touched.filter(i=>tile(g,enter,i).stamp!==tile(g,rows,i).stamp);
    if(touched.length===2&&first.length===1)pair=[first[0],touched.find(i=>i!==first[0])];
  }else if(n.film?.length)pair=[];
  return {net,body,flags,goal,moved,pair,rewired,
    repeated:n.o.frame_hash===b.o.frame_hash,active:net?.active};
}
export function inquiries(m,e){
  const {g,state:s}=m,{s:u}=e;
  const qs=[
    {...passage,relation:'pose-after-entry',expect:[u.at,u.facing],
      read:o=>o?.body&&[o.body.at,o.body.facing],rival:'forward momentum or the entrance normal determines the landing'},
    {...passage,relation:'actual-pair',expect:e.links,read:o=>o?.pair,
      rival:'the association seen during the transfer was already in force at departure'},
    {...acquired,relation:'distinct-visits',expect:population(u.seen),read:o=>o?.flags?.count,
      rival:'every use of an endpoint earns another indicator'},
    {...version,relation:'version-change',expect:e.change,read:o=>o?.rewired,
      rival:'links are permanent, or entering a passage always shuffles them'},
    {...access,relation:'official-arrival',expect:e.won,read:(_o,_n,w)=>w,
      rival:'complete coverage alone wins irrespective of destination or mode'}
  ];
  if(e.why)qs.push({...passage,relation:'no-durable-change',expect:true,read:o=>o?.repeated,
    rival:'a rejected move turns the actor or credits the first endpoint'});
  if(g.switches.length)qs.push({...version,relation:'active-marker',expect:e.change?!s.net.active:s.net.active,
    read:o=>o?.active,rival:'the mode is local to one switch or requires deliberate activation'});
  if(u.net){
    qs.push({...version,relation:'current-associations',expect:u.net.peer,read:o=>o?.net?.peer,
      rival:'unmatched glyphs form arbitrary pairs or preceding matches persist'},
      {...acquired,relation:'lit-glyphs',expect:litMotifs(u.net,u.seen),read:o=>o?.flags?.lit,
        rival:'acquisition attaches to a temporary partner instead of an occurrence'});
  }
  // A new association cannot be named in advance. Its pairing law and
  // the accounting across the revision are still falsifiable predictions.
  if(e.change)qs.push({...version,relation:'reconciled-legend',expect:true,
    read:o=>o?.net&&o.flags&&o.flags.lit===litMotifs(o.net,u.seen)&&
      o.flags.all===litMotifs(o.net,(1<<g.ends.length)-1),
    rival:'the remote indicators keep the old meaning while the board changes'});
  if(!e.won&&(u.net||population(u.seen)<g.ends.length))qs.push({...access,
    relation:'available-receiver',expect:!!u.net&&open(g,u),read:o=>o?.goal,
    rival:'only the actor chamber or the first new visit unlocks the receiver'});
  return qs;
}
