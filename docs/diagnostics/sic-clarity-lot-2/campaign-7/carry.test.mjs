import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {observedCarry} from '../../../../src/sic/observed-carry.ts';
import {carryReason} from '../../../../src/sic/reason-carry-en.ts';
import {action,count,isReasoningClause,noun,reference,renderSentence,sentences,site} from '../../../../src/sic/reasoning-english.ts';

const digest=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex').slice(0,16);
const target=[13,2,19,8];
function scene(actor,load,{piece=1,object=2}={}){
  const grid=Array.from({length:11},()=>Array(22).fill(0));
  const [l,t,r,b]=target;
  for(let x=l+1;x<r;x++)grid[t][x]=grid[b][x]=object;
  for(let y=t+1;y<b;y++)grid[y][l]=grid[y][r]=object;
  for(const [x,y] of load)grid[y][x]=object;
  const [x,y]=actor;
  grid[y][x]=grid[y][x+1]=grid[y+1][x]=piece;
  return grid;
}
const shape=(x,y)=>[[x,y],[x+1,y],[x,y+1]];
const start=scene([4,4],shape(5,5));
function trial(before,after,{frames=[after],won=false,command=4,criterion='carry.test_attachment_with_minimum_gap',facts={}}={}){
  const ref=(level,n,rows)=>'test:epoch:'+level+':revision:'+n+':frame:'+digest(rows);
  const at=ref(3,15,before), level=won?4:3;
  const c={criterion,capturedAt:{observationRef:at,sequence:14,level:3},evidence:[at],
    facts:{actor:[4,4,5,5],object:[5,5,6,6],held:[5,5,6,6],frame:target,phase:'carry_toward_frame',
      movedTogether:false,command:'ACTION'+command,interaction:'ACTION5',...facts}};
  const receipt={command,sessionId:'test',sequence:15,fromLevel:3,toLevel:level,frameCount:frames.length,
    nativeCheck:{family:'sic_carry_to_frame',reason:won?'official_boundary':'observe_completed_motion_or_transport_interaction',
      matched:won?true:null,observationRef:ref(level,16,after),boardFingerprint:digest(after)}};
  const boards={before,after,frames};
  return {c,receipt,boards,text(){
    const result=observedCarry(c,receipt,boards,won);
    if(!result)return;
    assert.ok(isReasoningClause(result));
    return renderSentence(result);
  }};
}

test('the approach alone leaves the object behind',()=>{
  const before=scene([1,4],shape(5,5)), after=scene([3,4],shape(5,5));
  const sample=trial(before,after,{criterion:'carry.measure_promising_direction',
    facts:{phase:'measure_transport_control',held:null,actor:[1,4,2,5]}});
  assert.match(sample.text(),/piece moved 2 pixels right while the object stayed in place/);
});
test('after interaction an adjacent pattern is only a possible pickup',()=>{
  const after=scene([4,4],shape(3,3));
  const sample=trial(start,after,{command:5,criterion:'carry.test_reachable_pickup',
    facts:{phase:'test_transport_interaction',held:null}});
  assert.match(sample.text(),/appeared beside the piece.*next move can test the attachment/);
  after[2][9]=2;
  assert.equal(trial(start,after,{command:5,criterion:sample.c.criterion,facts:sample.c.facts}).text(),undefined);
});
test('a stationary command cannot settle attachment, even with an earlier shared motion',()=>{
  assert.match(trial(start,start).text(),/attachment remains unconfirmed/);
  assert.match(trial(start,start,{criterion:'carry.minimum_measured_gap',facts:{movedTogether:true}}).text(),/did not reduce the gap/);
  assert.equal(trial(start,start,{frames:[scene([6,4],shape(7,5)),start]}).text(),undefined);
});
test('the same roles allow other colors, commands and positions',()=>{
  for(const [dx,dy,command,inks,expected] of [[2,0,4,{piece:7,object:9},'right'],[0,-3,1,{piece:12,object:6},'up']]){
    const before=scene([4,4],shape(5,5),inks), after=scene([4+dx,4+dy],shape(5+dx,5+dy),inks);
    assert.match(trial(before,after,{command}).text(),new RegExp('piece and the object moved '+Math.abs(dx+dy)+' pixels '+expected));
  }
  assert.match(trial(start,scene([2,4],shape(5,5)),{command:3}).text(),/piece moved 2 pixels left while the object stayed/);
});
test('rejects ambiguous counterparts, contradictions and unrelated evidence',()=>{
  const after=scene([6,4],shape(7,5));
  const extra=structuredClone(after);
  extra[1][9]=1;
  assert.equal(trial(start,extra).text(),undefined);
  for(const change of [t=>t.receipt.nativeCheck.matched=false,t=>t.receipt.sequence++,
    t=>t.c.capturedAt.observationRef='foreign',t=>t.c.evidence=[],t=>t.receipt.command=2,
    t=>t.boards.after=start,t=>t.c.facts.held=[3,3,4,4],t=>t.c.facts.frame=[12,2,19,8]]){
    const t=trial(start,after);
    change(t);
    assert.equal(t.text(),undefined);
  }
});
test('delivery needs a matching pattern inside the rim before the level changes',()=>{
  const before=scene([11,4],[[12,5],[13,5],[14,5]]);
  const delivered=scene([11,4],[[15,5],[16,5],[17,5]]);
  const options={won:true,command:5,criterion:'carry.test_delivery_after_transport',
    facts:{actor:[11,4,12,5],held:[12,3,14,7],movedTogether:true,phase:'test_delivery_at_frame'}};
  assert.match(trial(before,start,{...options,frames:[delivered,start]}).text(),/Frame 1 shows.*completed level 3/);
  assert.equal(trial(before,delivered,options).text(),undefined);
  assert.equal(trial(before,start,{...options,frames:[before,start]}).text(),undefined);
  assert.equal(trial(before,start,{...options,won:false,frames:[delivered,start]}).text(),undefined);
});
test('the immediate reset and projected precautions are both needed for a revised approach',()=>{
  const palette=['#000000','#4FCC30','#A356D6'];
  const c={criterion:'carry_identity.move.next_obligation',capturedAt:{sequence:4,observationRef:'known'},evidence:['known'],
    facts:{command:'ACTION1',phase:'move',held:null,guarded:{revised:true,next:{role:'take',after:3},remaining:12,
      separatedPairs:1,protectedPairs:0,hazards:[[1,0]],afterBanks:[0,1]},display:{newPlan:true,nextPickup:1,cargo:[{ink:1},{ink:2}]}},
    clause:sentences(action('precede',{subject:reference('action',4),object:noun('reset',{modifier:'earlier'}),tense:'past'}),
      action('require',{subject:noun('approach',{of:noun('object',{ink:2,location:site(2,7,'pixel')})}),object:count('move',3)}),
      action('have',{subject:noun('route'),object:count('command',12,undefined,'remaining')}))};
  assert.match(carryReason(c,palette),/reset after action 4.*precaution.*Up.*3 moves.*12 commands/);
  for(const alter of [x=>x.facts.guarded.revised=false,x=>x.facts.guarded.afterBanks=[1,1],x=>x.capturedAt.sequence++,
    x=>x.evidence=[],x=>x.facts.guarded.remaining++,x=>x.facts.display.newPlan=false]){
    const x=structuredClone(c);alter(x);assert.equal(carryReason(x,palette),undefined);
  }
});
