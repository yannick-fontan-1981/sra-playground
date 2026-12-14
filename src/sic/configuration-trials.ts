import { effectHandoff } from './effect-handoff.ts';
import { expectationFor } from './expected-coherences.ts';
import type { AccessQuestion } from './access-questions.ts';
import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { clickSite, type Site } from './local-response.ts';

type Factor = { action: string; site: Site; values: [number,number]; forward: string; reverse?: string };
export type ConfigurationMemory = { factors: Factor[]; visited: string[]; failures: string[] };
export type ConfigurationTrial = { action: string; from: string; expected: string; target: string; evidence: string[]; controlRef?: string; questions?: AccessQuestion[] };
export const newConfigurationMemory = (): ConfigurationMemory => ({factors:[],visited:[],failures:[]});
const bitAt = (rows: NativeRows, factor: Factor) => factor.values.indexOf(rows[factor.site[1]]?.[factor.site[0]] ?? -1);
function configuration(factors: Factor[], rows: NativeRows): string | null {
  const bits=factors.map(f=>bitAt(rows,f));
  return bits.includes(-1)?null:bits.join('');
}
const changedBit=(mask:string,j:number)=>mask.slice(0,j)+(mask[j]==='0'?'1':'0')+mask.slice(j+1);
function remember(values:string[], value:string) { if(!values.includes(value))values.push(value); }

function responseSite(before: NativeRows, after: NativeRows, action: string): Site | null {
  const focus=clickSite(action),reach=Math.max(2,Math.floor(Math.min(before.length,before[0]!.length)/8));
  let best:Site|null=null,nearest=Infinity,loX=Infinity,hiX=-1,loY=Infinity,hiY=-1;
  for(let y=0;y<before.length;y++) for(let x=0;x<before[y]!.length;x++) {
    if(before[y]![x]===after[y]?.[x])continue;
    const distance=focus?Math.abs(x-focus[0])+Math.abs(y-focus[1]):0;
    if(focus && distance>reach)continue;
    loX=Math.min(x,loX);hiX=Math.max(x,hiX);loY=Math.min(y,loY);hiY=Math.max(y,hiY);
    if(distance<nearest){best=[x,y];nearest=distance;}
  }
  if(!focus && Math.max(hiX-loX,hiY-loY)>reach)return null;
  return best;
}

export function observeConfiguration(m: ConfigurationMemory, before: NativeRows, after: NativeRows,
  action: string, ref: string, trial?: ConfigurationTrial): void {
  if(action==='RESET' || action==='ACTION7' || !before.length || before.length!==after.length ||
      before[0]!.length!==after[0]?.length)return;
  const previous=configuration(m.factors,before), result=configuration(m.factors,after);
  if(trial && trial.action===action && previous===trial.from && result!==trial.expected)
    remember(m.failures,trial.from+'/'+action);
  const known=m.factors.find(f=>f.action===action);
  if(known){
    if(bitAt(before,known)===1 && bitAt(after,known)===0)known.reverse=ref;
  }else if(m.factors.length<10){
    const site=responseSite(before,after,action);
    if(site){
      const [x,y]=site;
      // An alternative command that also writes an existing factor has not
      // supplied a new independently addressable bit.
      const preserves=m.factors.every(f=>bitAt(before,f)>=0 && bitAt(before,f)===bitAt(after,f));
      if(preserves && !m.factors.some(f=>f.site[0]===x && f.site[1]===y)){
        m.factors.push({action,site,values:[before[y]![x]!,after[y]![x]!],forward:ref});
        m.visited=[];m.failures=[];
      }
    }
  }
  for(const rows of [before,after]){
    const mask=configuration(m.factors,rows);
    if(mask!==null)remember(m.visited,mask);
  }
}

// A second local change makes a comparison possible without first spending
// a command on an unrelated failure. Require exactly one matching partner.
// The reverse transition remains a hypothesis, even for identical marks.
export function transferredComparison(m:ConfigurationMemory, before:NativeObservation, after:NativeObservation,
  rows:NativeRows, next:NativeRows, action:string):ConfigurationTrial|undefined {
  const last=m.factors.at(-1);
  if (!last || m.factors.length<2 || last.action!==action || last.forward!==after.observation_ref ||
      bitAt(rows,last)!==0 || bitAt(next,last)!==1) return;
  const partners=m.factors.filter(f=>f!==last && bitAt(rows,f)===1 && bitAt(next,f)===1 &&
    f.values[0]===last.values[0] && f.values[1]===last.values[1]);
  const prior=partners[0];
  if (partners.length!==1 || !prior || prior.forward===last.forward) return;
  const plan=nextConfiguration(m,next,after.available_action_refs);
  if (!plan || plan.action!==prior.action || plan.target!==plan.expected) return;
  const match=expectationFor('C01',after.observation_ref,['marque',prior.site.join(','),prior.values.join('/')],
    ['marque',last.site.join(','),last.values.join('/')]);
  const questions=effectHandoff(before,after,action,'compare/'+configuration(m.factors,next),
    {action:plan.action,needs:'compare/'+plan.from,fact:plan.action},
    {fact:prior.action,ref:prior.forward});
  if (match && questions) return {...plan, questions:[match,...questions]};
}

// A plausible pair alone does not justify interrupting a productive run.
// Prefer the comparison only if another intervention left the first effect
// intact on the scene immediately preceding the new opening.
export function prioritizeComparison(plan: ConfigurationTrial, producer: string, before: NativeObservation,
  control?: {from:string; to:string; op:string; ref:string}): ConfigurationTrial | undefined {
  if (!control || !control.ref || control.ref!==before.observation_ref ||
      control.from!==before.frame_hash || control.to!==before.frame_hash ||
      control.op===producer || control.op===plan.action || control.op==='RESET' || control.op==='ACTION7' ||
      plan.evidence.includes(control.ref)) return;
  return {...plan,controlRef:control.ref,evidence:[...plan.evidence,control.ref]};
}

// A failed toggle that changed something elsewhere distinguishes an
// unresponsive command from an active control whose mark persists. Ask if
// the partner keeps its mark too. Never propagate a chain of failed probes.
export function contrastAfterComparison(m: ConfigurationMemory, trial: ConfigurationTrial,
  before: NativeObservation, after: NativeObservation, rows: NativeRows, next: NativeRows,
  action: string): ConfigurationTrial | undefined {
  const source=after.observation_ref;
  if (!source || before.observation_ref===source || before.level_epoch!==after.level_epoch ||
      before.levels_completed!==after.levels_completed || before.state!==after.state ||
      before.frame_hash===after.frame_hash || trial.action!==action ||
      !m.failures.includes(trial.from+'/'+action) || trial.expected===trial.from ||
      configuration(m.factors,rows)!==trial.from || configuration(m.factors,next)!==trial.from) return;
  const match=trial.questions?.find(q=>q.id==='C01' && q.source===before.observation_ref);
  const first=m.factors.find(f=>f.action===action);
  const second=m.factors.at(-1);
  if (!match || !first || !second || first===second || second.forward!==before.observation_ref ||
      !trial.evidence.includes(first.forward) || !trial.evidence.includes(second.forward) ||
      !trial.controlRef || !trial.evidence.includes(trial.controlRef) ||
      m.factors.some(f=>f.forward===trial.controlRef || f.reverse===trial.controlRef) ||
      first.values[0]!==second.values[0] || first.values[1]!==second.values[1] ||
      bitAt(next,first)!==1 || bitAt(next,second)!==1 || second.reverse) return;
  const alternate=nextConfiguration(m,next,after.available_action_refs);
  if (!alternate || alternate.action!==second.action || alternate.expected===trial.from) return;
  if (rows.length!==next.length || rows.some((row,y)=>row.length!==next[y]?.length) ||
      !rows.some((row,y)=>row.some((v,x)=>v!==next[y]![x]))) return;
  const change=expectationFor('C11',source,['intervention',action,source],['changement','outside-tracked-sites',source]);
  const contrast=expectationFor('C13',source,
    ['prévoit','persistent-marks',alternate.action,trial.from],
    ['prévoit','independent-toggle',alternate.action,alternate.expected],
    ['disponible',alternate.action]);
  if (change && contrast) return {...alternate,questions:[contrast,change],
    evidence:[...new Set([...trial.evidence,...alternate.evidence,source])]};
}

export function nextConfiguration(m:ConfigurationMemory, rows:NativeRows, available:readonly string[]):ConfigurationTrial|null {
  const from=configuration(m.factors,rows);
  if(from===null || m.factors.length<2)return null;
  // A non-positional command may have passed through the site only once.
  // A return at the same site supplies a second witness that the control addresses it.
  const bound=m.factors.map((factor,index)=>({factor,index})).filter(({factor})=>
    (clickSite(factor.action)!==null || !!factor.reverse) && available.includes(factor.action.split(':')[0]!));
  if(bound.length<2)return null;
  const visited=new Set(m.visited), seen=new Set([from]), blocked=new Set(m.failures);
  const queue:[string,number][]=[[from,-1]];
  for(let i=0;i<queue.length;i++){
    const [at,first]=queue[i]!;
    const order=bound.map(({factor:f,index:j})=>({f,j,verified:at[j]==='0'||!!f.reverse}))
      .sort((a,b)=>Number(b.verified)-Number(a.verified));
    for(const {f,j} of order){
      if(blocked.has(at+'/'+f.action))continue;
      const target=changedBit(at,j);
      if(seen.has(target))continue;
      seen.add(target);
      const which=first<0?j:first;
      if(!visited.has(target)){
        const factor=m.factors[which]!;
        return {action:factor.action,from,expected:changedBit(from,which),target,
          evidence:[...new Set(m.factors.flatMap(bit=>bit.reverse?[bit.forward,bit.reverse]:[bit.forward]))]};
      }
      queue.push([target,which]);
    }
  }
  return null;
}
