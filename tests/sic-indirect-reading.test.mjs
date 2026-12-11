import assert from 'node:assert/strict';
import test from 'node:test';
import { createIndirectReading } from '../src/sic/indirect-reading.ts';

const board=()=>Array.from({length:18},()=>Array(18).fill(0));
const paint=(r,[x,y],pattern)=>pattern.forEach((line,i)=>line.forEach((v,j)=>r[y+i][x+j]=v));
function sample(criterion,facts,id,first,last,reason,matched=true){
  return {choice:{criterion,facts,evidence:['before']},command:{id},publicBefore:{frame:first,level:3},
    publicAfter:{frame:last,frames:[last],level:3,state:'NOT_FINISHED'},officialCompletion:false,
    receipt:{sequence:1,nativeCheck:{reason,matched}}};
}
function probe(id,p,q){
  const floor='known',target={cell:q,floor};
  return sample('surfaces.test_paired_opening_on_goal_route',{kind:'probe',target,from:{cell:p,floor},
    route:{probe:{focus:target,direction:id-1,expected:null}},expected:null,model:{floors:{known:{gates:{[q.join(',')]:true}}}}},
    id,board(),board(),'passage_and_arrival_surface_observed');
}
test('The last crossing asks about both the surface and the landing without using the return',()=>{
  const r=createIndirectReading(),x=probe(3,[6,7],[5,7]);
  const text=r(x).expectation;
  assert.match(text,/Left.*row 8, column 6/);
  assert.match(text,/change of surface/);
  x.publicAfter.frame=board();
  x.publicAfter.frame[4][4]=9;
  assert.equal(r(x).expectation,text);
  assert.match(r(probe(2,[4,1],[4,2])).expectation,/Down.*row 3, column 5/);
});
test('Inconsistent heading or absent opening defeats a crossing check',()=>{
  const r=createIndirectReading(),x=probe(3,[6,7],[5,7]);
  x.choice.facts.model.floors.known.gates={};
  assert.deepEqual(r(x),{});
  assert.deepEqual(r(probe(1,[6,7],[5,7])),{});
});
const contact='seated-contact.contact-return-and-access-prerequisites.v1';
function refused(id,p,q,tile){
  const first=board();
  paint(first,p,tile);
  return sample(contact,{origin:p,landing:q,command:'ACTION'+id},id,first,structuredClone(first),'piece_did_not_move',false);
}
test('Two differently shaped pieces can demonstrate a local refusal',()=>{
  const r=createIndirectReading();
  assert.match(r(refused(4,[4,2],[6,2],[[5,9],[9,9]])).result,/row 3, column 5.*row 3, column 7.*Right/);
  assert.match(r(refused(1,[9,9],[9,6],[[8,8,3],[3,8,3],[8,8,8]])).result,/row 10, column 10.*row 7, column 10.*Up/);
});
test('A duplicate, a contradiction or a reset cannot demonstrate a refusal',()=>{
  const r=createIndirectReading(),tile=[[5,9],[9,9]],x=refused(4,[4,2],[6,2],tile);
  paint(x.publicAfter.frame,[8,6],tile);
  assert.deepEqual(r(x),{});
  paint(x.publicAfter.frame,[4,2],[[0,0],[0,0]]);
  assert.deepEqual(r(x),{});
  x.receipt.nativeCheck.reason='piece_redirected_to_another_tile';
  assert.match(r(x).result,/row 7, column 9 instead of row 3, column 7/);
  x.receipt.restart=true;
  assert.deepEqual(r(x),{});
});
test('The next level alone cannot verify entry into a frame',()=>{
  const r=createIndirectReading(),x=refused(4,[4,2],[6,2],[[5,9],[9,9]]);
  Object.assign(x.choice.facts,{frame:[6,2],entersFrame:true,seated:true,contactEvidence:'prior'});
  Object.assign(x.receipt.nativeCheck,{reason:'official_boundary',matched:true});
  x.officialCompletion=true;
  x.publicAfter.level++;
  x.publicAfter.frames=[x.publicAfter.frame=board()];
  assert.match(r(x).result,/landing itself is unseen/);
  x.choice.facts.contactEvidence=null;
  assert.deepEqual(r(x),{});
});
test('A refill compares only earlier reserves from one continuous episode',()=>{
  const r=createIndirectReading(),x=refused(4,[4,2],[6,2],[[5,9],[9,9]]);
  const f=x.choice.facts;
  Object.assign(f,{reserve:28,roomIntent:'open',target:[6,2],contact:true,knownRooms:1,routeLength:1,freeCapacity:1});
  Object.assign(x.receipt.nativeCheck,{reason:'confirmed_remote_passage_opened_without_consuming_capacity',matched:true});
  r(x);
  x.receipt.sequence++;
  Object.assign(f,{reserve:19,roomIntent:'refill',target:[8,2],contact:false,routeLength:2});
  assert.match(r(x).reason,/9 below the earlier high of 28.*round trip of 4 moves/);
  x.receipt.sequence+=2;
  assert.equal(r(x).reason,undefined);
});
test('Repeated shapes need a unique match at the predicted position before a score change',()=>{
  const r=createIndirectReading(),first=board(),arrival=board(),shape=[[8,8],[1,8]];
  paint(first,[4,4],shape);
  paint(arrival,[4,8],shape);
  const x=sample('material-route.connected-floor-and-timed-clearance.v1',
    {command:'ACTION2',mechanism:'route',current:{size:2,bbox:[4,4,5,5],histogram:[[8,3],[1,1]]},projected:[8,4,9,5],controls:{ACTION2:[4,0]}},
    2,first,board(),'official_boundary');
  x.publicAfter.frames.unshift(first,arrival);
  x.officialCompletion=true;
  x.publicAfter.level++;
  assert.match(r(x).result,/frame 2.*row 9, column 5/);
  paint(arrival,[10,8],shape);
  assert.deepEqual(r(x),{});
});
