// Fast closed loop over the complete public transition archive. The only
// inputs to the component are the displayed raster, actions and budget.
// Measurements from animations are for the evaluator, after the choice.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {catalog,lens,vocabulary} from './glyph-alphabets.mjs';
import {read,save,evidence,sum,digest} from './harness.mjs';
import {decode} from './distill-records.mjs';
import {parse,observations} from './glyph-forks.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Reserves} from '../../src/gsa/factors/rates.mjs';
import {pulses} from '../../src/gsa/factors/tides.mjs';

const same=(a,b)=>a!=null&&b!=null&&JSON.stringify(a)===JSON.stringify(b);
function packet(t){
  return {frame:decode(t.visible,t.width),availableActionIds:t.menu};
}
export function archive(data=read(observations)){
  const {states,rows}=data;
  const next=new Map(),visible=new Map(),truth=new Map();
  for(const [id,state]of Object.entries(states))visible.set(id,packet(state));
  for(const [i,row]of rows.entries()){
    const {before,action,film}=row;
    if(!next.has(before))next.set(before,new Map());
    const table=next.get(before);
    assert(!table.has(action));
    table.set(action,i);
    const t=states[before],g=parse(t);
    const end=pulses(g,film.map(f=>decode(f,t.width))).final;
    truth.set(i,end);
  }
  for(const [id,actions]of next){
    assert.deepEqual([...actions.keys()].sort(),parse(states[id]).directions.slice().sort());
  }
  const start=rows[0].before;
  const levels=Math.max(...Object.values(states).map(s=>s.completed));
  return {start,levels,states,rows,next,visible,truth,forms:vocabulary(data)};
}

export function run(a,alphabet,options={},bound=116,display=lens(alphabet)){
  const pupil=new Reserves({enabled:true,stableOnly:true,morphology:true,experiments:true,
    grammar:true,unitCue:true,...options});
  const seen=new Map();
  const observe=id=>{
    if(!seen.has(id)){
      const old=a.visible.get(id),view=display.render(old,0,0);
      const hash=digest(view.frame);
      seen.set(id,{screen:scan(view.frame),hash,changed:hash!==digest(old.frame),menu:view.availableActionIds});
    }
    return seen.get(id);
  };
  const entries=[];
  let at=a.start;
  for(let i=0;i<bound&&a.states[at].completed<a.levels;i++){
    const s=observe(at);
    const selected=pupil.propose(s.screen,s.menu,bound-i);
    if(!selected)break;
    const {command,proof:q}=selected;
    const index=a.next.get(at).get(command.d);
    assert(Number.isInteger(index));
    const row=a.rows[index];
    const end=a.states[row.after].completed>a.states[at].completed;
    const n=observe(row.after);
    const result=pupil.observe(s.screen,n.screen,command,end,selected);
    const prediction=q.projection;
    const actual=a.truth.get(index);
    const hypotheses=q.used.flatMap(t=>{
      const h=t.reading?.analogy;
      if(!h)return [];
      assert.equal(t.observations,0);
      const test=result.analysis.readings?.find(v=>v.form===t.form);
      return [{form:t.form,roles:t.roles,expect:h.outcome,axis:h.readings.map(v=>v.profile?.axis??v.method),
        verified:test?.verified??null}];
    });
    const claim=result.discrimination;
    entries.push({index,command:command.d,frame:s.hash,changed:s.changed,credit:end,
      prediction,actual,match:prediction?same(prediction,actual):null,hypotheses,
      ...(q.opening&&{ranks:q.opening.ranks,selection:q.selection}),
      ...(claim?.constraints.some(v=>v.extrapolation)&&{
        rivals:claim.constraints.flatMap(v=>v.extrapolation?[v.extrapolation]:[]),
        conditional:q.experiment.conditional?.forecast[0]}),
      ...(claim&&{sample:claim.considered,survivors:claim.consistent.length,
        effects:claim.constraints.map(v=>v.individual.map(z=>z.free.length?null:z.offset))})});
    if(end)pupil.boundary();
    at=row.after;
  }
  const {family,index,flip}=alphabet,levels=a.states[at].completed;
  const guesses=entries.flatMap(t=>t.hypotheses);
  return {family,index,flip,options,levels,steps:entries.length,won:levels===a.levels,
    changed:entries.filter(t=>t.changed).length,route:entries.map(t=>t.command).join(''),
    forecasts:entries.filter(t=>t.prediction).length,correct:entries.filter(t=>t.match).length,
    guessed:guesses.length,verified:guesses.filter(t=>t.verified).length,entries};
}
export function totals(rows){
  return Object.entries(Object.groupBy(rows,t=>t.family)).map(([family,items])=>({
    family,n:items.length,solved:items.filter(t=>t.won).length,
    routes:new Set(items.map(t=>t.route)).size,
    ...Object.fromEntries(['levels','steps','changed','forecasts','correct','guessed','verified']
      .map(k=>[k,sum(items,t=>t[k])]))
  }));
}
export function survey(options={}){
  const a=archive(),alphabets=catalog(a.forms);
  const scores=alphabets.map(h=>run(a,h,options));
  const summary=totals(scores);
  return {archive:digest(a.rows),alphabets,scores,summary};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,version='U185a']=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  assert(['U185a','U186a'].includes(version));
  const file=evidence+version+'-variations.json.gz';
  const r=survey(version==='U186a'?{separate:true}:{});
  if(mode==='--write')save(file,r);
  else assert.equal(digest(read(file)),digest(r));
  console.log(r.summary);
}
