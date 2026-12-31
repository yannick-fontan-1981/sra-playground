// Applicability audit. A synthetic test supplies candidate premises and
// explicitly permits a measurement. No source identity or command is needed.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {episode} from '../../../src/gsa/knowledge/atlas/episode.mjs';
import {readAtlas} from './files.mjs';
import {audit} from './distinguish.mjs';

export function exercise(book,form,change) {
  const e=episode(book),index=form.roles.findIndex(r=>r.role===change.role);
  const term=form.inputs[index],goal={term:form.output,expected:change.first};
  const baseline=change.args;
  const task={goal,cases:[baseline,baseline.with(index,change.replacement)].map(args=>({
    assume:[...form.guards.map(k=>({term:k,value:true})),...args.map((v,i)=>({term:form.inputs[i],value:v}))]
  })),sensors:[{term,access:'available'}]};
  // The fixtures grant complete control of ordinary role values, never of
  // rights or a fixed command. Reject the whole comparison if it needs those.
  if([...form.inputs,form.output].some(k=>/^(rights|public)\./.test(k))) {
    assert.throws(()=>e.investigate(task),/Protected|Invalid/);
    return {status:'protected'};
  }
  const result=e.investigate(task);
  if(result.status!=='found')return {status:result.status,reason:result.reason};
  assert.deepEqual(result.labels,[1,0]);
  assert.equal(result.next().sensor.term,term);
  assert.deepEqual(result.next([{term,value:baseline[index]}]),{status:'found',satisfied:true});
  assert.deepEqual(result.next([{term,value:change.replacement}]),{status:'found',satisfied:false});
  e.reset();
  assert.equal(result.next().status,'expired');
  const blocked=e.investigate({...task,sensors:[{term,access:'blocked'}]});
  assert.equal(blocked.status,'incompatible');
  const unknown=e.investigate({...task,sensors:[{term,access:'unknown'}]});
  assert.equal(unknown.status,'missing');
  return {status:'verified',branches:result.cost.branches,applications:result.contexts.map(s=>s.cost.applications)};
}

export function actualPermissions(book){
  const frame=episode(book,{fixed:true}),results=[];
  for(const [id,role,left,right,expected,provided] of [
    ['mobilization.inquiry.contact','holdEvidence',[1],[2],[],[]],
    ['mobilization.inquiry.offer','contrastable',[],[0],0,[{term:'inquiry.affordable',value:true}]],
    ['mobilization.protection.readOnly','requested',[0,1],[0,1,2],[],[]]
  ]){
    const term=book.keyFor(id,role);
    const task={goal:{term:book.keyFor(id),expected},
      cases:[left,right].map(value=>({assume:[{term,value},...provided]})),
      sensors:[{term,access:'available'}]};
    const result=frame.investigate(task);
    assert.equal(result.status,'found');
    assert.deepEqual(result.labels,[1,0]);
    assert.equal(result.next().sensor.term,term);
    assert.equal(result.next([{term,value:right}]).satisfied,false);
    results.push({id,role,branches:result.cost.branches,
      values:result.contexts.map(c=>c.answers[0].value)});
  }
  const permissions=frame.ask('rights.stages');
  assert.deepEqual(permissions.answers[0].value,[1,1,0,0]);
  assert.equal(permissions.calls[0].id,'mobilization.relevance.rights');
  assert.equal(permissions.cost.actions,0);
  return {tested:results,authorityOnly:{id:permissions.calls[0].id,permissions:permissions.answers[0].value}};
}

export async function auditReflection(){
  const book=compileAtlas(),{forms,probes}=await readAtlas();
  const {influences}=audit(forms,probes);
  const byFamily={},exceptions=[];
  for(const f of book.rules) {
    const group=byFamily[f.family]??={total:0,forms:0,roles:0,protected:0,other:0,peak:0};
    group.total++;
    const rows=influences.get(f.id).map(w=>exercise(book,f,w));
    const passed=rows.filter(x=>x.status==='verified');
    group.roles+=passed.length;
    group.peak=Math.max(group.peak,...passed.map(x=>x.branches));
    if(passed.length===f.roles.length) group.forms++;
    else {
      if(rows.every(x=>x.status==='protected')) group.protected++;
      else group.other++;
      exceptions.push({id:f.id,problems:rows.filter(x=>x.status!=='verified')});
    }
  }
  return {byFamily,exceptions,fixed:actualPermissions(book)};
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(await auditReflection(),null,2));
