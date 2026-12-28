// Independent sequences of worlds. A lesson is whatever the preceding
// decisions actually revealed, without naming a source or a target law.
// Every arm has its own observations, budget, interventions and memory.
import assert from 'node:assert/strict';
import {experiment} from './transfer-contradictions.mjs';
import {laws} from './transfer-conduits.mjs';
import {stream} from './transfer-networks.mjs';
import {accumulate} from '../../src/gsa/factors/portability.mjs';
import {indices,sameSequence} from '../../src/gsa/factors/collections.mjs';
import {evidence,read,save,digest} from './harness.mjs';

export function network(seed,type){
  const draw=stream(seed);
  const n=6+draw(5),alphabet=indices(3+draw(3)).map(i=>seed*10+i);
  const neighbors=indices(n).map(()=>[]);
  function connect(a,b){
    if(a===b||neighbors[a].includes(b))return;
    neighbors[a].push(b);neighbors[b].push(a);
  }
  for(let i=0;i<n;i++){
    if(type==='ring'){
      connect(i,(i+1)%n);
      if(draw(2))connect(i,(i+2)%n);
    }else if(type==='islands'){
      for(let j=0;j<i;j++)if(i%2===j%2)connect(i,j);
    }else if(type==='chain'){
      if(i)connect(i-1,i);
    }else if(type==='patches'){
      if(i%3)connect(i,i-1);
      if(i>2)connect(i,i-3);
    }else throw Error(type);
  }
  const places=indices(n);
  for(let i=n-1;i>0;i--){
    const k=draw(i+1);[places[k],places[i]]=[places[i],places[k]];
  }
  const needs=[],values=[];
  for(let i=0;i<n;i++){
    needs.push(alphabet[draw(alphabet.length)]);
    const j=neighbors[i].find(x=>x<i);
    values.push(j!=null&&draw(4)===0?values[j]:alphabet[draw(alphabet.length)]);
  }
  if(sameSequence(needs,values))needs[0]=alphabet.find(t=>t!==values[0]);
  const spec={neighbors:places.map(i=>neighbors[i].map(j=>places.indexOf(j))),needs:places.map(k=>needs[k]),alphabet};
  const state={active:alphabet[draw(alphabet.length)],values:places.map(k=>values[k])};
  return {spec,state,budget:n+draw(4)};
}
const edition=['local','memory','selective','both'];
export function sequences(base=379172,n=24,directedEvidence=false){
  const rows=[];
  for(const pattern of ['constant','switch','volatile']){
    for(let i=0;i<n;i++){
      const draw=stream(base+i);
      const first=draw(laws.length),next=(first+1+draw(laws.length-1))%laws.length;
      const prior={};
      const shapes=['chain','ring','islands','patches'],offset=draw(4);
      for(let j=0;j<8;j++){
        const type=shapes[(j+offset)%4];
        const seed=base+100+i*8+j;
        const input=network(seed,type);
        const law=laws[pattern==='volatile'?draw(laws.length):pattern==='constant'||j<4?first:next];
        const arms={};
        for(const [k,key]of edition.entries()){
          const earlier=k%2?prior[key]:undefined;
          const trace=[];
          const t=experiment(input,law,earlier,{trace,warrantTests:k>=2,directedEvidence,deadlines:true,restore:true});
          assert.equal(t.cost,trace.length);
          assert(!t.unknown&&t.cost<=input.budget);
          // A credit can replace the measured image. Do not rely on
          // the last observation of a successful execution to teach.
          const available=t.served?trace.slice(0,-1):trace;
          const seen=available.findLast(r=>r.observation)?.observation.kept;
          if(k%2&&seen)prior[key]=accumulate(earlier,seen);
          arms[key]={...t,earlier,seen,recipe:digest(trace.map(v=>v.command??v.host)),
            declined:trace.filter(v=>v.transfer?.declined).length};
        }
        if(!j){
          assert.deepEqual(arms.local,arms.memory);
          assert.deepEqual(arms.selective,arms.both);
        }
        rows.push({pattern,i,j,type,seed,law,budget:input.budget,arms});
      }
    }
  }
  function reduce(group){
    const col=key=>group.map(t=>t.arms[key]);
    const totals=Object.fromEntries(edition.map(key=>{
      const cells=col(key);
      const sum=k=>cells.reduce((n,v)=>n+Number(v[k]??0),0);
      return [key,{served:sum('served'),cost:sum('cost'),revisions:sum('revisions'),
        undo:sum('undo'),reset:sum('reset'),declined:sum('declined'),refuted:sum('refuted'),
        applied:cells.filter(v=>v.suspicions>0).length}];
    }));
    const impact=(a,b)=>{
      const wins=group.filter(t=>t.arms[b].served&&!t.arms[a].served).length;
      const losses=group.filter(t=>t.arms[a].served&&!t.arms[b].served).length;
      const changed=group.filter(t=>t.arms[a].recipe!==t.arms[b].recipe).length;
      return {wins,losses,changed};
    };
    return {n:group.length,totals,unconditional:impact('local','memory'),transfer:impact('selective','both'),
      precaution:impact('memory','both'),interaction:totals.both.served-totals.memory.served-
        totals.selective.served+totals.local.served};
  }
  const groups=Object.fromEntries(Object.entries(Object.groupBy(rows,t=>t.pattern)).map(([key,a])=>[key,reduce(a)]));
  return {rows,summary:{base,n,groups,total:reduce(rows),proof:digest(rows)}};
}
if(import.meta.main){
  const validation=process.argv[3]==='--validate';
  const direction=process.argv.includes('--direction');
  const mode=process.argv[2]??'--check',path=evidence+(direction?'U211yb':'U211ya')+'-episodes'+(validation?'-validation':'')+'.json';
  const result=direction?(validation?sequences(349057,240,true):sequences(6920418,240,true)):
    validation?sequences(6920418,240):sequences();
  if(mode==='--write'){save(path,result.summary);save(path+'.gz',result.rows)}
  else{
    assert.equal(mode,'--check');
    assert.deepEqual(result.summary,read(path));
    assert.equal(result.summary.proof,digest(read(path+'.gz')));
  }
  console.log(JSON.stringify(result.summary.total));
}
