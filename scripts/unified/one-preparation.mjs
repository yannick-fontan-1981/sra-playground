// One measured preparation and one counterfactual. The chooser never
// receives A outcomes, the next command in the tape or the pair labels.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,digest} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';
import {lookup,contrastAt,predicates} from '../../src/gsa/factors/contribution-table.mjs';

const input=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const methods=['uniform','local','raw','influence','joint','favor','repeated'];
const sum=a=>a.reduce((n,t)=>n+t,0),mean=a=>a.length?sum(a)/a.length:0;
const fixed=x=>Math.round(x*1e6)/1e6;
export function ranks(v){
  return v.map(x=>v.length===1?0:sum(v.map(y=>Math.abs(x-y)<1e-8?0:Math.sign(x-y)))/(v.length-1));
}
export function scoreOne(menu,memory,table,s,b,view){
  const compare=contrastAt(s,b,view,table);
  const f=memory.read(view);
  const choices=menu.map(a=>{
    const {observed,change}=compare(a);
    const local=memory.scores(f(a)).combined;
    return {uniform:0,local,raw:observed,influence:change,repeated:+sameCommand(a,b)};
  });
  const p=ranks(choices.map(t=>t.local)),q=ranks(choices.map(t=>t.influence));
  return choices.map((t,i)=>({...t,joint:p[i]+q[i],favor:q[i]>0?2+p[i]:p[i]}));
}
export function valueOf(choices,effects){
  assert.equal(choices.length,effects.length);
  const risks=effects.map(t=>Number(t.after.credit>0));
  const gains=effects.map(t=>Number(t.after.credit>0)-Number(t.before.credit>0));
  const different=[];
  for(const [i,u]of gains.entries())for(let j=0;j<i;j++)if(gains[j]!==u)different.push([i,j]);
  const expected=Object.fromEntries(methods.map(k=>{
    const scores=choices.map(t=>t[k]);
    assert(scores.length&&scores.every(Number.isFinite));
    const top=Math.max(...scores);
    const selected=scores.flatMap((x,i)=>Math.abs(top-x)<1e-8?[i]:[]);
    const delta=different.map(([i,j])=>{
      const diff=scores[i]-scores[j];
      return Math.abs(diff)<1e-8?.5:+((gains[i]-gains[j])*diff>0);
    });
    return [k,{credit:mean(selected.map(i=>risks[i])),relative:mean(selected.map(i=>gains[i])),
      correct:mean(delta),agreement:sum(delta),unique:selected.length===1}];
  }));
  return {possible:Math.max(...risks),offers:choices.length,pairs:different.length,expected};
}
export function testGame(g,cached,score){
  assert.equal(g.fixture,digest(cached.examples));assert.equal(g.hash,cached.hash);
  const rows=cached.examples,completed=[],memory=new CreditedRelations();
  const selected=new Map(g.records.map(t=>[t.i+1,t]));
  const last=Math.max(...selected.keys());
  let before,prior,current=scene(rows[0]);
  function scene(x){return x&&scan(x.view)}
  for(let j=0;j<=last;j++){
    const t=rows[j],h=selected.get(j);
    if(h){
      assert(before&&sameCommand(prior,input(h.b)));
      const menu=h.trials.map(u=>input(u.a));
      if(menu.length){
        const choices=scoreOne(menu,memory,score,before,prior,current);
        const result=valueOf(choices,h.trials);
        completed.push({j,code:g.code,lessons:memory.episodes.length,point:menu.some(k=>k.p),
          mixed:menu.some(k=>k.p)&&menu.some(k=>!k.p),...result});
      }
    }
    if(j===last)break;
    const c=input(t),next=scene(rows[j+1]);
    if(Number.isInteger(c.d)&&c.d>0&&c.d<=6)memory.advance(current,c,next,t.credit);
    else memory.restart();
    prior=c;before=current;current=next;
  }
  return completed;
}
export function totals(rows){
  const answers=rows.filter(t=>t.pairs>0);
  const groups=Object.values(Object.groupBy(rows,t=>t.code));
  const total=f=>fixed(sum(rows.map(f)));
  const table=Object.fromEntries(methods.map(k=>{
    const gap=groups.map(list=>sum(list.map(t=>t.expected[k].credit-t.expected.local.credit)));
    return [k,{picks:total(t=>t.expected[k].credit),improvement:total(t=>t.expected[k].relative),
      correct:total(t=>t.expected[k].agreement),perMenu:fixed(mean(answers.map(t=>t.expected[k].correct))),
      unique:total(t=>+t.expected[k].unique),
      better:gap.filter(x=>x>1e-8).length,worse:gap.filter(x=>x< -1e-8).length}];
  }));
  return {menus:rows.length,games:groups.length,distinguishing:answers.length,comparable:total(t=>t.pairs),
    ceiling:total(t=>t.possible),offers:total(t=>t.offers),table};
}
export function run(dir){
  const controls=read(evidence+'U436b-uses.json.gz');
  const weights=read(evidence+'U447a-weights.json.gz');
  assert.equal(weights.signature,digest(predicates));
  assert.deepEqual(controls.records.map(t=>t.code).sort(),successes);
  const records=controls.records.flatMap(g=>{
    const fold=weights.folds.find(t=>t.test.includes(g.code));
    assert(!fold.donors.includes(g.code));assert.equal(fold.hash,digest(fold.models));
    return testGame(g,read(join(dir,g.code+'.json.gz')),lookup(fold.models));
  });
  const groups={all:()=>true,cold:r=>!r.lessons,warm:r=>r.lessons,other:r=>!r.point,
    click:r=>r.point&&!r.mixed,mixed:r=>r.mixed};
  return {records,summary:{scope:'Existing autonomous prefix and one measured preparation. The comparison replaces the measured effect with an imagined absence of response. Only the examiner sees the actual outcomes before and after preparation. Menus generated before the next recorded input. The sampling over-represents the end of early episodes.',
    source:digest(controls.records),weights:digest(weights),proof:digest(records),
    groups:Object.fromEntries(Object.entries(groups).map(([k,f])=>[k,totals(records.filter(f))]))}};
}
if(import.meta.main){
  const data=run(process.argv[2]);
  save(evidence+'U447b-one-context.json.gz',data);
  save(evidence+'U447b-one-context.json',data.summary);
  for(const [k,v]of Object.entries(data.summary.groups))
    console.log(k,v.menus,v.ceiling,v.comparable,...Object.values(v.table).map(t=>t.picks.toFixed(2)+'/'+t.correct.toFixed(1)));
}
