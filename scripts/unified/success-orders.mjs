// Compare four consequences against public measurements from a common
// prefix. The two legs are rerun in both orders, never through a win.
import assert from 'node:assert/strict';
import {read,save,evidence,digest,check} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {coordinates} from '../../src/gsa/factors/reference-frame.mjs';
import {indicators} from '../../src/gsa/factors/linked-indicators.mjs';
import {wiring,evidence as signal} from '../../src/gsa/factors/signals.mjs';
import {proposals,measured} from '../../src/gsa/factors/junctions.mjs';
import {reading,closure} from '../../src/gsa/factors/propagation.mjs';
import {contrastValues} from '../../src/gsa/factors/controlled-pairs.mjs';
import {sameEncoding as equal} from '../../src/gsa/factors/collections.mjs';
import {evaluate,series} from './success-paired.mjs';

const question=t=>t.modeling.question;
const comparison=q=>q.inference?.contrast??q.course?.network?.contrast??q.course?.contrast;
export function geometry(q,o){
  const {referenceFrame:frame}=q;
  const m=frame&&coordinates(frame,o.frame[0].length,o.frame.length);
  const scene=o=>scan(m?m.raster(o.frame):o.frame);
  const act=c=>{
    if(c.d!==6)return {action:m?.toPublic[c.d]??c.d};
    const [x,y]=m?m.publicPoint(c.p):c.p;
    return {action:6,point:{x,y}};
  };
  const menu=actions=>actions.map(d=>m?.toInternal[d]??d);
  return {scene,act,menu};
}
function reader(q,s,menu){
  const k=q.course;
  if(q.inference?.law==='contributions'){
    const g=indicators(s,menu);assert(g);
    return n=>{
      const obs=g.read(n);
      return obs&&{view:obs.measures,semantic:obs.values};
    };
  }
  if(k?.network){
    const g=wiring(s,{inputs:[k.scope,...k.fixed],feedback:k.feedback});assert(g);
    return n=>{
      const a=signal(g,n);
      return a&&{view:a.output.map(x=>+(x!==g.off)),semantic:[a.input,a.inside,a.output]};
    };
  }
  if(k?.flow){
    const p=proposals(s,menu,256,{exactSides:true}).find(t=>
      t.process&&t.proof.sense===k.sense&&equal(t.proof.box,k.box));
    assert(p);
    const {cfg}=p.process;
    return n=>{
      const a=reading(cfg,n,measured);
      if(!a)return;
      const v=closure(cfg.sides,a.ports,cfg.root);
      return {view:[a.active.length,v.leaks,v.groups.length,v.cycles],semantic:[a.ports,a.focus??null],focus:a.focus};
    };
  }
  throw Error('No reader');
}
function select(data){
  return data.filter(t=>t.row.view==='native'&&!t.row.policy.includes('without'));
}
function issue(t,i){
  const {steps}=t.row,q=question(t.decisions[i]);
  const trial=comparison(q);
  if(!trial?.b)return;
  return {i,level:steps[i].level,trial};
}
export async function measure(data){
  const rows=[];
  for(const t of select(data)){
    const r=t.row;
    check(r);assert.equal(t.proof.hash,r.hash);
    assert.equal(digest(t.decisions),r.audit);
    const host=dispatcher(r.seed),b=bench(host,r);
    try{
      let readState,previous;
      const answers=[];
      for(const [i,step]of r.steps.entries()){
        const q=question(t.decisions[i]);
        const request=issue(t,i);
        if(!request)continue;
        const {a,b:other,channel}=request.trial;
        const o=await b.prefix(i),{scene,act}=geometry(q,o);
        assert.deepEqual(act(a),{action:step.action,point:step.point});
        if(previous!==step.level){
          readState=reader(q,scene(o),o.availableActionIds);previous=step.level;
        }
        function take(z){
          const credit=z.levelsCompleted>=step.level;
          const body=!credit&&readState(scene(z));
          return {hash:signature(z),credit,...body&&{view:body.view,semantic:digest(body.semantic),focus:body.focus}};
        }
        async function run(source,actions){
          let x=source??await b.prefix(i);
          const prefix=[];
          for(const d of actions){
            if(x.levelsCompleted>=step.level||x.state!=='NOT_FINISHED')break;
            const c=act(d);
            assert(x.availableActionIds.includes(c.action));
            x=await b.call(c);prefix.push(take(x));
          }
          return prefix;
        }
        const base=take(o),[left,joint]=await run(o,[a,other]),[right,reverse]=await run(null,[other,a]);
        assert.equal(left.hash,step.after);
        const answer={base,left,right,joint,reverse};
        if(channel){
          const [now]=await run(null,[channel]);
          const [,again]=await run(null,[a,channel]);
          const [,twice]=await run(null,[a,a]);
          Object.assign(answer,{now,again,twice});
        }
        answers.push({request,answer});
      }
      rows.push({source:r.hash,code:r.code,costs:b.costs,answers});
      console.log(r.code,answers.length,b.costs.paid);
    }finally{host.close()}
  }
  return rows;
}
export function reviewOrders(data,observations){
  const summary=read(evidence+'U211r-paired.json');
  assert.deepEqual(evaluate(data,summary.policies,series.U211r[2]),summary);
  const source=select(data);
  assert.deepEqual(observations.map(t=>t.code),source.map(t=>t.row.code));
  return observations.map(({code,source:hash,answers,costs},k)=>{
    const t=source[k];
    assert.equal(t.row.hash,hash);
    const requests=t.row.steps.flatMap((_,i)=>issue(t,i)??[]);
    assert.deepEqual(answers.map(a=>a.request),requests);
    let predictions=0,errors=0,unknown=0,absent=0,effective=0,unchanged=0,commute=0;
    let cancelled=0,observed=0,conditional=0,jointOnly=0,equalDespiteFocus=0;
    const channels={tested:0,inPlace:0,different:0,second:0,matched:0,refuted:0};
    for(const {request:{trial,i},answer:a} of answers){
      assert.equal(a.left.hash,t.row.steps[i].after);
      assert.equal(a.base.hash,i?t.row.steps[i-1].after:t.row.opening);
      const {proof:p}=trial;
      for(const name of ['base','left','right','joint','reverse']){
        const v=a[name]?.view,forecast=p[name];
        if(!v||!forecast){absent++;continue}
        assert.equal(v.length,forecast.length);
        for(const [j,x]of forecast.entries()){
          if(x==null){unknown++;continue}
          predictions++;
          if(v[j]!==x)errors++;
        }
      }
      if(a.joint?.semantic&&a.reverse?.semantic){
        effective++;
        if(a.joint.semantic===a.reverse.semantic)unchanged++;
        if(p.commutes===(a.joint.semantic===a.reverse.semantic))commute++;
        if(a.joint.focus!=null&&a.joint.focus!==a.reverse.focus&&equal(a.joint.view,a.reverse.view))
          equalDespiteFocus++;
      }
      if(a.base.view&&a.left.view&&a.right.view&&a.joint?.view){
        const q=contrastValues(a.base.view,a.left.view,a.right.view,a.joint.view,a.reverse?.view);
        const proposed=p.effects.filter(t=>t.balanced);
        cancelled+=proposed.length;
        observed+=proposed.filter(x=>q.some(y=>x.j===y.j&&y.balanced)).length;
        conditional+=+q.some(t=>t.prerequisite);
        jointOnly+=+q.some(t=>t.coRequired);
      }
      if(trial.channel){
        for(const [j,[test,first,second]]of [[trial.now,a.left,a.now],[trial.again,a.twice,a.again]].entries()){
          if(!test||!first||!second)continue;
          if(!first.credit&&!second.credit&&(!first.semantic||!second.semantic))continue;
          const same=first.credit&&second.credit||first.semantic!=null&&first.semantic===second.semantic;
          channels.tested++;
          if(same)channels.inPlace++;else channels.different++;
          if(j===1)channels.second++;
          if(same===test.equivalent)channels.matched++;else channels.refuted++;
        }
      }
    }
    return {code,orders:answers.length,effective,unchanged,commute,equalDespiteFocus,predictions,
      errors,unknown,absent,cancelled,observed,conditional,jointOnly,channels,costs};
  });
}
if(import.meta.main){
  const op=process.argv[2]??'--check',data=read(evidence+'U211r-paired.json.gz');
  const file=evidence+'U211r-orders.json.gz';
  const r=op==='--write'?await measure(data):read(file);
  const result=reviewOrders(data,r);
  if(op==='--write')save(file,r);
  else assert.equal(op,'--check');
  for(const row of result)console.log(JSON.stringify(row));
}
