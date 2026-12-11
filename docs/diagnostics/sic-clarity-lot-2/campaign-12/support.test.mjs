import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {actorChoiceRationale} from '../../../../src/sic/choice-actor-rationales.ts';
import {action,site,isReasoningClause} from '../../../../src/sic/reasoning-english.ts';
import {planReading} from '../../../../src/sic/resolution-explanation-migration.ts';
import {supportReading, supportReturn, supportResultText} from '../../../../src/sic/support-transfer-reading.ts';

const palette=['#000000','#fffea3','#ef4141','#2765d3','#50b848','#ffa033'];
const hash=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex').slice(0,16);
const ref=(i,token)=>'test:epoch:2:revision:'+i+':frame:'+token;
const read=(c,field)=>supportReading(c,field,palette);
function trial(kind='support',rotated=false) {
  const push=kind==='support'||kind==='control', load=kind==='transfer'||kind==='exchange';
  const pos=(x,y)=>rotated?[y,x]:[x,y];
  const id=push?(rotated?2:4):5,command='ACTION'+id,actor=rotated?4:2,partner=rotated?5:3;
  const from=pos(1,1),to=push?pos(2,1):from,target=pos(3,1),source=pos(1,3),peer=kind==='exchange'?target:pos(3,3);
  const other=kind==='exchange'?source:kind==='landing'?target:peer;
  const gate=pos(2,4), open=kind==='open';
  const before=Array.from({length:18},()=>Array(18).fill(0));
  function draw(rows,[x,y],pixels) {
    for(let j=0;j<9;j++) rows[3*y+1+Math.floor(j/3)][3*x+2+j%3]=pixels[j];
  }
  const sprite=i=>[0,i,0,i,i,i,0,i,0], weight=[6,6,6,6,7,6,6,6,6], clear=Array(9).fill(0);
  draw(before,from,sprite(actor));draw(before,peer,sprite(partner));
  if (push) draw(before,to,weight);
  if (load) draw(before,source,weight);
  const after=structuredClone(before);
  if (push) {draw(after,from,clear); draw(after,to,sprite(actor)); draw(after,target,[8,6,8,6,8,6,8,6,8]);}
  else if (kind==='landing') {draw(after,peer,clear);draw(after,target,sprite(partner));}
  else if (load) {draw(after,source,kind==='exchange'?sprite(partner):clear);draw(after,target,weight);}
  else {draw(after,target,[7,8,7,8,7,8,7,8,7]);if(open)draw(after,gate,Array(9).fill(2));}
  const observationRef=ref(12,hash(before)),end=ref(13,hash(after)),evidence=ref(3,'1'.repeat(16)),motion=ref(6,'a'.repeat(16));
  const prior=[{ink:actor,cell:from},{ink:partner,cell:peer}],pieces=[{ink:actor,cell:to},{ink:partner,cell:other}];
  const goals=[[0,0],[0,3]], linked=kind==='open'||kind==='closed';
  const facts={
    command,actor,index:1,planned:2,from,to,actors:prior,
    kind:linked?'compose_subject_with_linked_control':'compose_group_destination_after_access',
    directions:[{action:command,axis:pos(1,0),evidence:motion}],role:{moved:true,contact:false,capacity:0},
    goals,unoccupied:goals,routeLeg:{actor,from,end:to,moves:1,event:true,gates:open?[{cell:gate,open:true}]:[]},
    relay:{goals,finalActors:goals,remaining:3,addedSupports:push?[target]:[],movedLoads:load?[target]:[],
      supportKnown:evidence,future:{kind:push?'support':'transfer',remaining:0,command,target:to,at:push?target:from,
        evidence,objectFrom:load?[source]:push?[to]:[],objectTo:load?[target]:[]}},
    ...(!push?{reflection:{visible:kind==='transfer',landings:kind==='exchange'?[target,source]:[target],knownCommand:command,evidence}}:{}),
    ...(kind==='control'?{control:{at:pos(4,4),passages:[gate],matchingAppearance:true,evidence:[],release:false}}:{})
  };
  const c={...actorChoiceRationale(facts,[evidence,motion]),
    capturedAt:{observationRef,sequence:11,level:2,stepIndex:1},
    continuation:{matched:true,observationRef,reason:'actor_outcome_observed',guard:'pair',action:11}};
  const observationFacts={kind:'relay_pair',beforeRef:observationRef,afterRef:end,prior,pieces,
    ...(kind==='transfer'?{shift:{from:source,to:target}}:{}),
    gates:linked||kind==='control'?[{cell:gate,before:false,after:open}]:[]};
  const r={sessionId:'test',sequence:12,command:id,fromLevel:2,toLevel:2,frameCount:1,
    nativeCheck:{family:'sic_observed_actor_composition',reason:'actor_outcome_observed',matched:true,observationRef:end,observationFacts}};
  return {c,r,b:{before,after,frames:[after]},draw,target,source,gate};
}
function result({c,r,b}) {
  const clause=supportReturn(c,r,b);
  assert.ok(isReasoningClause(clause));
  return supportResultText(c,clause,palette);
}

test('A push separates the immediate arrival from the untested foothold, even when the plan turns away',()=>{
  const e=trial(), {c}=e;
  c.facts.next={command:'ACTION1',actor:2,from:c.facts.to,to:[2,0]};
  assert.match(read(c,'reason'),/red piece.*weight at row 2, column 3.*Push right.*crossing/);
  assert.match(read(c,'expectation'),/row 2, column 3.*farther right.*row 2, column 4/);
  assert.match(result(e),/row 2, column 3.*checkered pattern.*row 2, column 4.*test whether it holds/);
  const turned=trial('support',true);
  assert.match(read(turned.c,'reason'),/green piece.*Push down/);
  assert.match(result(turned),/green piece reached row 3, column 2.*at row 4, column 2/);
  const control=trial('control');
  assert.match(read(control.c,'reason'),/way to the control at row 5, column 5/);
  assert.match(result(control),/passages stayed closed.*yet to be tested/);
});

test('A stationary actor, a moving partner and a transferred pattern are separate observations',()=>{
  const land=trial('landing');
  assert.match(read(land.c,'expectation'),/stay at row 2, column 2.*row 2, column 4/);
  assert.match(result(land),/red piece stayed.*blue piece moved from row 4, column 4 to row 2, column 4/);
  const move=trial('transfer');
  assert.match(read(move.c,'reason'),/outline marks.*Space/);
  assert.match(result(move),/pattern from row 4, column 2 appeared at row 2, column 4.*unverified/);
  const exchange=trial('exchange',true);
  assert.match(read(exchange.c,'expectation'),/row 4, column 2 and row 2, column 4 swap/);
  assert.match(result(exchange),/orange piece moved.*landing there is still unconfirmed/);
  const clause=supportReturn(exchange.c,exchange.r,exchange.b);
  clause.clauses[1].destination.term.row++;
  assert.equal(supportResultText(exchange.c,clause,palette),undefined);
});

test('A changed target can coincide with a closed passage or an observed opening',()=>{
  const closed=trial('closed'), opened=trial('open');
  assert.doesNotMatch(read(closed.c,'expectation'),/passage/);
  assert.match(read(opened.c,'expectation'),/Does the passage at row 5, column 3 open/);
  assert.match(result(closed),/stayed in place.*pattern changed.*stayed closed/);
  assert.match(result(opened),/pattern changed.*passage at row 5, column 3 opened/);
  const {c,r,b}=opened;
  r.nativeCheck.observationFacts.gates=[];
  assert.equal(supportReturn(c,r,b),undefined);
  assert.match(read(c,'expectation'),/passage/);
});

test('Missing, contradictory, future and ambiguous premises withhold all three readings',()=>{
  for (const [kind,change] of [
    ['support',c=>c.evidence.shift()],['support',c=>c.continuation.matched=false],
    ['support',c=>c.facts.relay.future.at[0]++],['support',c=>c.facts.relay.future.remaining++],
    ['support',c=>c.facts.directions.push(c.facts.directions[0])],['support',c=>c.facts.directions[0].axis[0]=-1],
    ['support',c=>c.facts.relay.supportKnown=c.evidence[0]=ref(13,'a'.repeat(16))],
    ['support',c=>c.facts.relay.addedSupports.push([3,2])],['transfer',c=>c.facts.reflection.landings.push([3,1])],
    ['transfer',c=>c.facts.reflection.knownCommand='ACTION2'],['exchange',c=>c.facts.relay.future.objectFrom=[]],
    ['landing',c=>c.facts.reflection.landings=[c.facts.from]],['landing',c=>c.clause.clauses.pop()],
    ['control',c=>c.facts.control.evidence.push(c.evidence[0])],['open',c=>c.facts.routeLeg.gates[0].open=false]
  ]) {
    const {c,r,b}=trial(kind);
    change(c);
    for(const field of ['reason','expectation']) assert.equal(read(c,field),undefined,String(change));
    assert.equal(supportReturn(c,r,b),undefined,String(change));
  }
});

test('A matched guard cannot replace the exact returned board, the actor pair or the gate',()=>{
  for (const change of [
    r=>r.nativeCheck.matched=false,r=>r.nativeCheck.reason='other',r=>r.sequence++,r=>r.toLevel++,
    r=>r.sessionId='foreign',r=>r.command=1,r=>r.nativeCheck.observationFacts.pieces.pop(),
    r=>r.nativeCheck.observationFacts.prior.reverse().pop(),r=>r.nativeCheck.observationFacts.beforeRef='',
    (_,b)=>delete b.frames,(_,b)=>b.frames=[b.before],(_,b)=>b.after[3][3]=9
  ]) {
    const {c,r,b}=trial();
    change(r,b);
    assert.equal(supportReturn(c,r,b),undefined,String(change));
    assert.match(read(c,'reason'),/Push right/);
    assert.match(read(c,'expectation'),/farther right/);
  }
  for (const kind of ['support','open','transfer','exchange','landing']) {
    const {c,r,b,draw,target,gate,source}=trial(kind);
    draw(b.after,kind==='open'?gate:kind==='exchange'?source:target,Array(9).fill(0));
    r.nativeCheck.observationRef=r.nativeCheck.observationFacts.afterRef=ref(13,hash(b.after));
    assert.equal(supportReturn(c,r,b),undefined,kind);
  }
});

test('A reflected landing requires the summary’s inherited reach clause at the exact stationary actor cell',()=>{
  for (const kind of ['transfer','exchange','landing','open','closed']) {
    const {c}=trial(kind), [x,y]=c.facts.to;
    const knownEvidence=new Set([c.capturedAt.observationRef,...c.evidence]);
    const option={field:'expectation',gameCode:'TEST',palette,choice:c,knownEvidence};
    const clause=action('reach',{object:site(x+1,y+1)});
    const accepted=planReading({...option,clause});
    assert.equal(accepted.text,read(c,'expectation'));
    assert.equal(planReading(option),undefined);
    assert.equal(planReading({...option,clause:action('reach',{object:site(x+2,y+1)})}),undefined);
    assert.deepEqual(planReading({...option,clause,returnedRef:'unrelated'}),accepted);
    knownEvidence.delete(c.capturedAt.observationRef);
    assert.equal(planReading({...option,clause}),undefined);
  }
});
