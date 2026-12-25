import assert from 'node:assert/strict';
import {baseline,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {fieldPanel} from '../../src/gsa/field-controls.mjs';
import {compact,falling,endpoint,shortest,pose,forecastRoute} from '../../src/gsa/adhesion-mechanics.mjs';
import {numberOf} from '../../src/gsa/law-program.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {CollectiveAdhesion,questions,observeFall} from '../../src/gsa/collective-adhesion.mjs';
import {orientations} from '../../src/gsa/visual-axes.mjs';

const [code,file]=process.argv.slice(2),g=baseline.find(t=>t.code===code),h=dispatcher(g.seed);
function domain(m){
  // No release, no action limit. Winning edges are absorbing and do
  // not contribute more successors. Keep a witness of each dead end.
  const queue=[m.initial],known=new Map([[compact(m,m.initial),0]]),back=[[]];
  const wins=new Set(),dist=new Map(),sample=[],terminals=new Set(),paths=[[]];
  let edges=0;
  for(const [i,s]of queue.entries()){
    for(const d of [1,2,3,4]){
      const z=falling(m,{...s,remaining:Infinity},d),next=endpoint(m,s,d);
      const id=compact(m,next);
      assert.equal(id,compact(m,z.state));
      edges++;
      if(z.won){wins.add(i);terminals.add(id);continue}
      if(!known.has(id)){
        known.set(id,queue.length);
        queue.push(next);paths.push(paths[i].concat(d));
        back.push([]);
      }
      back[known.get(id)].push(i);
    }
  }
  const frontier=[...wins];
  for(const i of wins)dist.set(i,1);
  for(const j of frontier)for(const i of back[j])if(!dist.has(i)){
    dist.set(i,dist.get(j)+1);
    frontier.push(i);
  }
  for(const [i,s]of queue.entries())if(!dist.has(i)&&sample.length<4)sample.push(compact(m,s));
  return {states:queue.length+terminals.size,terminals:terminals.size,edges,
    soluble:dist.size+terminals.size,dead:queue.length-dist.size,minimum:dist.get(0),sample,
    trap:paths.find((_,i)=>!dist.has(i))};
}
async function level(l){
  const load=()=>h.send({type:'load',code,level:l});
  const opening=await load(),m=fieldPanel(opening.frame,opening.availableActionIds.includes(5));
  const d=domain(m),plan=shortest(m,m.initial,m.width),route=forecastRoute(m,m.initial,plan.steps);
  assert(route?.at(-1).won);
  if(!m.toggle)assert.equal(d.minimum,plan.steps.length);
  let symmetries=0;
  for(const {local} of orientations(opening.frame)){
    const other=fieldPanel(local,m.toggle);
    assert.equal(other.width,m.width);
    assert.equal(compact(other,other.initial),compact(m,m.initial));
    symmetries++;
  }
  async function trial(word,tryRecovery=false){
    const pilot=new CollectiveAdhesion(new Knowledge());
    let last=await load(),s=m.initial;
    const logs=[];
    for(const d of word){
      const z=falling(m,s,d);
      const r=await h.send({type:'action',actionId:d===7?d:m.axes[d-1]});
      const won=r.levelsCompleted>last.levelsCompleted;
      const v=observeFall(m,{o:{state:r.state},rows:r.frame,film:r.frames},won);
      const checks=questions(m,z).map(q=>[q.relation,q.expect,q.read(v,null,won)]);
      for(const [key,a,b] of checks)assert.deepEqual(b,a,key+' at '+l+'/'+logs.length);
      if(z.restored)assert.equal(digest(r.frame),digest(opening.frame));
      logs.push({d,won,reset:z.restored,after:digest(r.frame),checks});
      s=z.state;last=r;
      if(won)break;
    }
    let recovery;
    if(tryRecovery){
      const b={o:{available_action_refs:last.availableActionIds.map(i=>'ACTION'+i)},left:m.width+1};
      const p=pilot.decide({...m,s,rejected:new Set()},b);
      assert(p&&numberOf(p.command)===7);
      const r=await h.send({type:'action',actionId:numberOf(p.command)});
      assert.equal(digest(r.frame),digest(opening.frame));
      recovery={command:p.command,evidence:p.evidence,after:digest(r.frame)};
    }
    return {logs,recovery,sameGeometry:JSON.stringify(pose(s))===JSON.stringify(pose(m.initial))};
  }
  const head=plan.steps[0];
  const extra=Array(m.width-plan.steps.length).fill(head);
  const last=await trial(extra.concat(plan.steps));
  const exhausted=await trial(Array(m.width).fill(head));
  const pair=m.toggle?await trial([5,5]):null;
  const context=m.toggle?await trial([head,5,5]):null;
  const recovery=d.trap?.length&&d.trap.length<m.width?await trial(d.trap,true):null;
  console.log(l,d.states,d.soluble,d.dead,plan.steps.length,plan.ways,
    last.logs.at(-1).won,exhausted.logs.at(-1).reset,pair?.sameGeometry);
  return {l,opening:digest(opening.frame),symmetries,domain:d,plan,route,last,exhausted,pair,context,recovery};
}
const levels=[];
try{for(let l=1;l<=g.levels;l++)levels.push(await level(l))}
finally{h.close()}
save(file,{code,levels});
