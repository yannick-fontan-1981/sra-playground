import { relayControlOccupied as occupied, relayGateClosed, relayPlatformAvailable, relaySingleSteps,
  relayTransitionKey, type RelayModel, type RelayState, type RelayStep } from './observed-relay-plan.ts';
import type { Access } from './coherence-access.ts';

export const coherences = {
  "C01": "Correspondance",
  "C02": "Complétude",
  "C03": "Symétrie",
  "C04": "Conservation",
  "C05": "Continuité",
  "C06": "Exclusivité",
  "C07": "Complémentarité",
  "C08": "Dépendance",
  "C09": "Utilité fonctionnelle",
  "C10": "Progression",
  "C11": "Cohérence causale",
  "C12": "Cohérence temporelle",
  "C13": "Cohérence informationnelle",
  "C14": "Cohérence du but",
  "C15": "Consensus",
  "C16": "Réciprocité",
  "C17": "Réversibilité",
  "C18": "Compensation",
  "C19": "Substitution",
  "C20": "Équivalence fonctionnelle",
  "C21": "Composition",
  "C22": "Propagation",
  "C23": "Synchronisation",
  "C24": "Provenance",
  "C25": "Persistance conditionnelle",
  "C26": "Déblocage",
  "C27": "Minimalité",
  "C28": "Hiérarchie des contraintes"
} as const;
export type Coherence = keyof typeof coherences;
export type CoherenceClaim = {rule:Coherence; sites:number[]};
export type Dispute = {reason?:'pose'|'link'; scope:string; prior:string; command:string; forecast:string; observed:string; evidence:string};
export const poseId=(s:RelayState)=>JSON.stringify([s.actors,s.loads,s.supports,s.reflectors,s.subjects??[]]);
export function disputeFor(scope:string,step:RelayStep,actual:RelayState|undefined,evidence:string):Dispute{
  return {scope,prior:poseId(step.before),command:JSON.stringify([step.actor,step.action]),forecast:poseId(step.after),
    observed:actual?poseId(actual):'unreadable',evidence};
}
export function rejectedForecasts(scope:string,disputes:readonly Dispute[]){
  const refuted=new Set<string>();
  for(const item of disputes)if(item.scope===scope&&item.observed!=='unreadable'){
    const [actor,command]=JSON.parse(item.command);
    const unpack=(id:string)=>{const [actors,loads,supports,reflectors,subjects]=JSON.parse(id);return {actors,loads,supports,reflectors,subjects}};
    refuted.add(relayTransitionKey(unpack(item.prior),actor,command,unpack(item.forecast)));
  }
  return refuted;
}
const distance=(a:number,b:number)=>Math.abs(a%64-b%64)+Math.abs((a>>6)-(b>>6));
const all=(s:RelayState)=>[...s.actors,...s.loads,...s.reflectors,...(s.subjects??[])];
const count=(s:RelayState)=>s.loads.length+s.supports.length;
const same=(a:RelayState,b:RelayState)=>poseId(a)===poseId(b);
const open=(m:RelayModel,s:RelayState,p:number)=>!m.gates.some(g=>g.cell===p&&relayGateClosed(g,s,m.plate));
const solid=(m:RelayModel,s:RelayState,p:number)=>m.floor.has(p)||s.supports.includes(p)||
  !!m.platforms?.some(f=>f.cell===p&&relayPlatformAvailable(f,s));
const adjacent=(a:number,b:number)=>distance(a,b)===1;
const owner=(s:RelayState,c:number)=>s.actors.includes(c)?'actor':s.loads.includes(c)?'load':s.reflectors.includes(c)?'reflector':undefined;

// A model predicts what should hold. A claim only admits the proposed step.
// Its physical confirmation is a separate event, after dispatch.
export function explainRoute(m:RelayModel,access:Access,line:readonly RelayStep[]):CoherenceClaim[][]|undefined {
  if(!line.length)return;
  const result:CoherenceClaim[][]=line.map(()=>[]);
  let valid=true;
  const check=(i:number,rule:Coherence,ok:boolean,...sites:number[])=>{
    if(!ok)valid=false;
    result[i]!.push({rule,sites});
  };
  const end=line.length-1, first=line[0]!.before, last=line[end]!.after;
  const original=new Set([poseId(first)]);
  const controls=m.gates.map(g=>g.control!);
  check(0,'C01',controls.every(c=>c!==undefined&&c!==access.exposed)&&new Set(controls).size===m.gates.length
    &&m.gates.every(g=>access.switches[g.control!]===access.links[g.cell]),...controls);
  const hidden=m.gates.filter(g=>occupied(first,g.cell));
  check(0,'C02',hidden.length===1&&hidden[0]!.cell===access.covered&&
    Object.keys(access.switches).length===m.gates.length+1,access.covered);
  check(0,'C24',access.evidence.length>=3&&access.evidence.every(Boolean)&&
    m.exchanges?.every(r=>!r?.actor||access.evidence.includes(r.actor))!==false);
  const second={...m,observedPistons:{...m.observedPistons,[access.covered]:-access.pistons[access.covered]!}};
  const start=line[0]!;
  check(0,'C15',[m,second].every(model=>relaySingleSteps(model,first).some(t=>
    t.action===start.action&&t.actor===start.actor&&same(t.after,start.after))),access.covered);
  const firstReveal=line.findIndex(t=>!occupied(t.after,access.covered));
  if(firstReveal<0)return;
  check(firstReveal,'C13',occupied(line[firstReveal]!.before,access.covered)
    &&access.links[access.covered]!==undefined&&open(m,line[firstReveal]!.after,access.covered)
      ===occupied(line[firstReveal]!.after,hidden[0]!.control!),access.covered);
  const entrants=new Set<number>();
  const participating=new Set<number>();
  const releases=new Map<number,number>();
  const operated=new Map<number,string>();
  let lastSwitch=-1;
  for(const [i,t] of line.entries()){
    const {before:b,after:a,actor}=t;
    const from=b.actors[actor]!,to=a.actors[actor]!;
    participating.add(actor);
    check(i,'C04',count(b)===count(a)&&b.actors.length===a.actors.length&&a.reflectors.length===b.reflectors.length);
    check(i,'C06',all(a).length===new Set(all(a)).size&&all(a).every(c=>open(m,a,c)));
    check(i,'C21',(!i||same(line[i-1]!.after,b))&&solid(m,a,to),from,to);
    const repeats=original.has(poseId(a));
    if(i&&line[i-1]!.action===t.action||repeats){
      // An exact recurrence in a static field would start a redundant period.
      check(i,'C12',!repeats,from,to);
    }
    original.add(poseId(a));
    if(b.supports.length)check(i,'C10',b.supports.every(c=>a.supports.includes(c)),...b.supports);
    if(t.projected.length){
      for(const dest of t.projected){
        const common=b.reflectors.some((r,j)=>m.arms[j]!.some((axis,k)=>{
          const n=(dest-r)/axis;
          return n>0&&Number.isInteger(n)&&occupied(b,r+m.arms[j]![1-k]!*n);
        }));
        check(i,'C03',common,dest);
      }
    }else if(from!==to&&!adjacent(from,to)){
      check(i,'C16',occupied(b,to)&&occupied(a,from)&&owner(a,from)===owner(b,to),from,to);
    }
    const moving=a.actors.filter((c,j)=>c!==b.actors[j]);
    if(moving.length>1)check(i,'C23',moving.every(c=>solid(m,a,c)&&open(m,a,c)),...moving);
    const changes=m.gates.filter(g=>relayGateClosed(g,b,m.plate)!==relayGateClosed(g,a,m.plate));
    for(const g of changes){
      const c=g.control!,p=g.cell;
      const closing=relayGateClosed(g,a,m.plate);
      check(i,'C11',occupied(a,c)!==occupied(b,c)&&(!closing||!occupied(a,p)),c,p);
      if(closing)releases.set(p,i);
      else if(releases.has(p))check(i,'C17',open(m,a,p)&&occupied(a,c)===occupied(line[releases.get(p)!]!.before,c),c,p);
      if(closing&&occupied(b,p)){
        const axis=access.pistons[p]!;
        let destination=p+axis;
        while(b.loads.includes(destination))destination+=axis;
        check(i,'C22',occupied(a,destination)||a.supports.includes(destination),p,destination);
        if(b.actors.includes(p)&&b.loads.includes(p+axis))
          check(i,'C18',a.actors.includes(p+axis)&&a.loads.includes(destination)&&count(b)===count(a),p+axis,destination);
      }
    }
    for(const c of controls){
      const was=owner(b,c),now=owner(a,c);
      if(was&&now&&was!==now){
        const gate=m.gates.find(g=>g.control===c)!;
        check(i,'C19',open(m,b,gate.cell)===open(m,a,gate.cell),c,gate.cell);
      }
    }
    const held=owner(a,access.exposed);
    if(held&&!occupied(b,access.exposed)){
      lastSwitch=i;
      check(i,'C08',access.platforms.every(f=>f.control===access.exposed&&relayPlatformAvailable(f,a)),access.exposed);
    }
    for(const gate of m.gates){
      const control=gate.control!;
      if(!occupied(a,control))continue;
      const holder=owner(a,control)!;
      if(!operated.has(control))operated.set(control,holder);
      else if(operated.get(control)!==holder)
        check(i,'C20',open(m,a,gate.cell),control,gate.cell);
    }
    for(const mark of access.platforms){
      if(!a.actors.includes(mark.cell))continue;
      entrants.add(mark.cell);
      check(i,'C25',!!held&&relayPlatformAvailable(mark,a),mark.control,mark.cell);
      check(i,'C05',b.actors.some(p=>adjacent(p,mark.cell)||p===mark.cell),mark.cell);
      if(!b.actors.includes(mark.cell)){
        check(i,'C26',lastSwitch>=0&&lastSwitch<i&&!relayPlatformAvailable(mark,first),mark.control,mark.cell);
        check(i,'C28',!!held&&line.slice(lastSwitch,i).every(part=>occupied(part.after,mark.control)),mark.control,mark.cell);
      }
    }
    // Only the active component, a forced displacement or a reflected subject may move.
    if(!changes.length&&!t.projected.length&&moving.length===1&&from!==to){
      check(i,'C27',b.loads.every(c=>a.loads.includes(c)||c===to||adjacent(c,from)||
        (m.capacity[actor]!>1&&distance(c,from)<=m.capacity[actor]!)),from,to);
    }
  }
  check(end,'C07',participating.size===first.actors.length,...first.actors);
  check(end,'C09',entrants.size>0,...entrants);
  check(end,'C14',m.goals.length===last.actors.length&&m.goals.every(c=>last.actors.includes(c)),...m.goals);
  return valid?result:undefined;
}
