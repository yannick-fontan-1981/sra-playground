// Native counterfactuals outside qualification. The historical action B
// sets the question. Candidate A sees only the public view before B.
// Future actions in the successful run do not determine the menu of A.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {scan,key,taxicab} from '../../src/gsa/factors/scene.mjs';
import {admitted} from './observed-repertoire.mjs';
import {digest,save,read,game} from './harness.mjs';

export const positions=[0,1,2,4,8];
const clicks=s=>s.point?[s.point.x,s.point.y]:undefined;
const op=s=>s.point?{action:s.action,point:s.point}:{action:s.action};
const command=s=>({type:'action',actionId:s.action,...s.point&&{data:s.point}});
const usable=s=>Number.isInteger(s.action)&&s.action>=1&&s.action<=6;
const allowed=(state,input)=>state.state==='NOT_FINISHED'&&state.availableActionIds.includes(input.action);
const same=(a,b)=>a.action===b.action&&(!a.point&&!b.point||a.point&&b.point&&key(clicks(a))===key(clicks(b)));
const project=s=>({view:s.frame,menu:s.availableActionIds,completed:s.levelsCompleted,state:s.state});
const hash=s=>digest(project(s));
const check=(a,t)=>assert.equal(digest({frame:a.frame,level:a.level,levelsCompleted:a.levelsCompleted,
  state:a.state,availableActionIds:a.availableActionIds}),t);

// Candidate generation is deliberately cheap. The experiment concerns
// scope, including directions, a neutral action, clicks and mixed inputs.
export function candidates(view,menu,b){
  const options=menu.filter(k=>k>=1&&k<=5).map(action=>({action}));
  if(menu.includes(6)){
    const scene=scan(view),p=clicks(b),anchor=p&&scene.label(p);
    const byArea=(x,y)=>y.area-x.area||x.i-y.i;
    const context=scene.objects.filter(t=>t!==anchor);
    const add=t=>{if(t)options.push({action:6,point:{x:t.point[0],y:t.point[1]}})};
    const near=(x,y)=>p?taxicab(x.point,p)-taxicab(y.point,p)||byArea(x,y):byArea(x,y);
    if(anchor)add(context.filter(t=>t.shape===anchor.shape).sort(near)[0]);
    add(context.slice().sort(near)[0]);
    add(context.filter(t=>t.copies===1).sort(byArea)[0]);
    add(context.slice().sort((x,y)=>x.area-y.area||x.i-y.i)[0]);
    add(context.slice().sort(byArea)[0]);
    if(p)add(context.slice().sort((x,y)=>-near(x,y))[0]);
  }
  return options.filter((a,i)=>!same(a,b)&&!options.slice(0,i).some(t=>same(a,t)));
}

export function changedCount(a,b){
  if(a.length!==b.length||a.some((r,i)=>r.length!==b[i].length))return null;
  let n=0;
  for(let y=0;y<a.length;y++)for(let x=0;x<a[y].length;x++)if(a[y][x]!==b[y][x])n++;
  return n;
}

async function measure(row,cache,design){
  const {code,seed,steps}=row;
  assert.equal(row.hash,cache.hash);
  assert.equal(digest(cache.examples),cache.digest);
  const engine=dispatcher(seed);
  const records=[];
  let starts=0,actions=0;
  const at=async i=>{
    const a=await engine.send({type:'load',code,level:1});
    starts++;check(a,row.opening);
    let q=a;
    for(const t of steps.slice(0,i)){
      assert(usable(t)&&allowed(q,t));
      q=await engine.send(command(t));actions++;check(q,t.after);
    }
    assert.deepEqual(q.frame,cache.examples[i].view);
    return q;
  };
  const send=async (prev,c)=>{
    assert(allowed(prev,c));
    actions++;
    return engine.send(command(c));
  };
  try{
    for(const i of design?design.positions(cache.examples):positions){
      const step=steps[i];
      if(!step||!steps.slice(0,i+1).every(usable)||cache.examples[i].credit)continue;
      const used=steps.slice(0,i).filter(t=>t.level===step.level).length;
      if(used+2>game.get(code).budgets[step.level-1])continue;
      const {view,menu}=cache.examples[i],b=op(step);
      const options=design?design.options(view,menu,b,cache.examples[i+1].view,cache.examples[i+1].menu):candidates(view,menu,b);
      const trials=[];
      for(const a of options){
        const first=await at(i);
        const ra=await send(first,a);
        const ab=ra.levelsCompleted===first.levelsCompleted&&allowed(ra,b)?await send(ra,b):undefined;
        const start=await at(i);
        const rb=await send(start,b);
        check(rb,step.after);
        const ba=allowed(rb,a)?await send(rb,a):undefined;
        const known=ab&&ba;
        const stats=(x,y)=>({changed:hash(x)!==hash(y),pixels:changedCount(x.frame,y.frame),
          credit:y.levelsCompleted-x.levelsCompleted});
        trials.push({a,before:stats(first,ra),context:stats(first,rb),
          ...ba&&{after:stats(rb,ba)},...ab&&{reverse:stats(ra,ab)},
          ...(known?{orderMatters:hash(ab)!==hash(ba),jointCredit:ba.levelsCompleted-ab.levelsCompleted,
            difference:changedCount(ab.frame,ba.frame)}:{incomplete:true}),
          witness:[first,ra,rb,ab,ba].map(t=>t?hash(t):null)});
      }
      records.push({i,b,offered:options.length,menu:digest(options),trials});
    }
    return {code,hash:row.hash,fixture:cache.digest,starts,actions,records,...design&&{design:design.name}};
  }finally{await engine.close()}
}
export async function collect(input,dir,output,part=0,count=1,design){
  const {rows}=admitted(input);
  let total=0;
  for(const [i,row] of rows.entries()){
    if(i%count!==+part)continue;
    const name=join(output,row.code+'.json.gz');
    const cache=read(join(dir,row.code+'.json.gz'));
    if(!existsSync(name))save(name,await measure(row,cache,design));
    const result=read(name);
    assert.equal(result.design,design?.name);
    assert.equal(result.fixture,cache.digest);
    assert.equal(result.hash,row.hash);
    total+=result.records.reduce((n,v)=>n+v.trials.length,0);
    console.log(i+1,total,result.actions);
  }
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await collect(...process.argv.slice(2));
