import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { investigate, infer, solveChallenge, verifiedTrial } from '../src/sic/algebra/discovery.ts';
import { laws, move } from '../docs/diagnostics/gsr-algebra/universe-01/universe.mjs';

const {report,cards,examples,board}=JSON.parse(readFileSync(
  new URL('../docs/diagnostics/gsr-algebra/universe-01/official-replay.json',import.meta.url),'utf8'));
const [a,b]=examples;
const control=(id:string)=>cards.find((c:{id:string})=>c.id===id);
const prefix=(count:number)=>({controls:cards,observations:a.observations.slice(0,count)});

test('withhold the decisive return: four laws survive and the same intervention is requested',()=>{
  assert.deepEqual(a.observations.slice(0,4),b.observations.slice(0,4));
  const request=investigate(prefix(4));
  assert.equal(request.kind,'experiment');
  assert.equal(request.id,'C05');
  assert.deepEqual(request.plan,b.events[4].plan);
  assert.equal(new Set(request.plan.predictions.map(p=>p.values[0])).size,4);
  const table=infer(prefix(4));
  assert.equal(table.length,4);
  for(const t of examples) {
    const result=t.observations[4];
    const review=verifiedTrial(request.plan,result.source,result.from,result.to);
    assert.ok(review?.unique!=null);
    assert.deepEqual(table[Number(review.unique)]!.keys,t.freeze.law.keys);
    assert.equal(verifiedTrial(request.plan,request.plan.source,result.from,result.to),undefined);
  }
});

test('identical challenge commands but swapping either plan causes an immediate collision',()=>{
  assert.deepEqual(a.observations.map((o:any)=>o.id),b.observations.map((o:any)=>o.id));
  for(const [i,t] of examples.entries()){
    const used=new Set(t.observations.map((o:any)=>o.id));
    const controls=cards.filter((c:any)=>!used.has(c.id));
    const result=solveChallenge({...board,controls,law:t.freeze.law});
    assert.deepEqual(result,t.plan);
    for(const s of t.plan.steps)assert.ok(!used.has(s.input));
    const [x,y]=move(laws[report.pair[1-i]],control(t.plan.steps[0].input),board.start);
    assert.equal(board.map[y][x],'#');
  }
});

test('an unknown attribute combination cannot supply a route',()=>{
  const controls=[{id:'unseen',features:{}}];
  const result=solveChallenge({...board,controls,law:a.freeze.law});
  assert.equal(result.status,'exhausted');
});

test('both simple models can be refuted, forcing a new measurement',()=>{
  const lab=prefix(0);
  for(let i=0;i<5;i++){
    const action=investigate(lab);
    assert.ok('id' in action);
    const from=lab.observations.at(-1)?.to??[0,0];
    const to=move(laws[24],control(action.id),from);
    if(i===4){
      assert.equal(action.kind,'experiment');
      const review=verifiedTrial(action.plan,'E5',from,to);
      assert.equal(review?.unique,null);
      assert.ok(review?.answers.every(v=>v.status==='refuted'));
    }
    lab.observations.push({id:action.id,from,to,source:'E'+(i+1)});
  }
  assert.equal(investigate(lab).kind,'measure');
});
