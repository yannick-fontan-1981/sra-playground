import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {coupled} from '../../src/gsa/factors/products.mjs';
import {Courses,effect} from '../../src/gsa/factors/courses.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

function scene(count,lamps=2,transpose=false){
  const rows=Array.from({length:47},()=>Array(13*count+25).fill(3));
  function row(n,y,w,h,dir){
    for(let i=0;i<n;i++){
      const x=6+13*i;
      for(let v=-h;v<=h;v++)for(let u=-w;u<=w;u++)
        rows[y+v][x+u]=Math.abs(v)===h||Math.abs(u)===w?2:8;
      for(let j=1;j<=10;j++)rows[y+dir*(h+j)][x]=5+i%2;
    }
  }
  row(count,6,2,2,1);
  row(lamps,39,3,2,-1);
  const s=scan(transpose?rows[0].map((_,x)=>rows.map(a=>a[x])):rows);
  for(const t of s.objects)t.ranks={addressed:t.a===t.b?.8:.3,responded:.5};
  return s;
}

test('a compatible register can be covered without assumptions about the hidden goal',()=>{
  for(const n of [2,3,5,6])for(const transpose of [false,true]){
    const s=scene(n,2,transpose);
    const models=[...coupled(s,100)];
    assert.equal(models.length,2);
    assert.equal(models.filter(m=>m.belief>0)[0].edges.length,2**n);
    assert(![...coupled(s,2)].length);
    const courses=new Courses({controls:true}),plans=[];
    courses.offer(s,[6],100,plans);
    const best=plans.sort((a,b)=>b.utility-a.utility)[0];
    assert.equal(best.receipt.role,'combination/0');
    const q=best.course.steps[0],ask=[];
    courses.bind(best,(relation)=>ask.push(relation),()=>assert.fail(),[],s);
    assert.deepEqual(ask,['localEffect']);
    const [x,y]=q.command.p;
    const next=structuredClone(s.rows);
    next[y][x]=7;
    assert(effect(s,scan(next),q));
    const [l,t]=q.stable[0];next[t][l]=7;
    assert(!effect(s,scan(next),q));
  }
});
test('a singleton receiver requests independent evidence for the input role',()=>{
  const courses=new Courses({controls:true});
  const s=scene(3,1),p=[];
  courses.offer(s,[6],40,p);
  assert.equal(p.length,0);
  const earlier=scene(4,3,true),old=[];
  courses.boundary();courses.offer(earlier,[6],40,old);
  const preferred=old.find(x=>x.receipt.role==='combination/0');
  courses.observe(earlier,null,preferred.command,true,'example',preferred);
  courses.boundary();courses.offer(s,[6],40,p);
  assert.equal(p.length,1);
  assert.equal(p[0].receipt.prior.ref,'example');
  courses.options.noControlMemory=true;
  courses.boundary();const muted=[];
  courses.offer(s,[6],40,muted);
  assert(!muted.length);
});
test('counterfactuals for new operations change the intended option only',()=>{
  const base=configuration('factoredjunction');
  const pairs={itinerary:'itinerary',confidencepath:'noCourseLearning',product:'noProduct',
    visitall:'noCover',ray:'noRays',balance:'balance',portagreement:'noPortAgreement',
    marginals:'noMargins',controls:'controls',controlmemory:'noControlMemory',controlrank:'noRolesAtControls'};
  for(const [cut,field] of Object.entries(pairs)){
    const other=configuration('factoredjunctionwithout'+cut);
    assert.deepEqual({...base,[field]:!base[field]},other,cut);
  }
});
test('common surround is still not a connection when it covers less than half the scene',()=>{
  const {rows}=scene(4);
  // Remove the conductors and print alternating short stripes off the
  // registers. The background remains connected around each enclosure.
  for(let y=0;y<rows.length;y++)for(let x=0;x<rows[0].length;x++){
    if(rows[y][x]===5||rows[y][x]===6)rows[y][x]=3;
    if(x%5&&y>0&&y<rows.length-1&&Math.abs(y-6)>3&&Math.abs(y-39)>3)rows[y][x]=4;
  }
  const s=scan(rows);
  assert(s.label([0,0]).area<s.h*s.w/2);
  assert.deepEqual([...coupled(s,100)],[]);
});
