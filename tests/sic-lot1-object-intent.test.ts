import assert from 'node:assert/strict';
import test from 'node:test';
import { objectIntent } from '../src/sic/object-intent.ts';
import type { Command, Point } from '../src/sic/intent-language.ts';

const palette=['#FFFFFF','#000000','#F93C31','#1E93FF'];
const press=(id:number):Command=>({id});
const click=(x:number,y:number):Command=>({id:6,data:{x,y}});
const decide=(criterion:string,facts:Record<string,unknown>,c:Command,paths?:Point[][])=>
  objectIntent({criterion,facts,evidence:['current','prior']},c,palette,paths);
const tracking='reactive-target.response-hypotheses-and-contact-prerequisites.v1';
const access='inventory-access.object-match-slot-and-reserve.v1';
const route='nested-passage.opening-connection-and-room-clearance.v1';
const lights='lit-route.exposure-ranking-and-measured-phase.v1';

test('a visible side supports the front layer only if an earlier part shares the placement',()=>{
  const k='facets.front_layer', c=click(4,7), box=[3,6,7,8];
  const f={click:[4,7],support:{bbox:box,palette_value:2},faceBox:box,faceColor:2,
    compound:true,empty:false,covered:true,side:true,knownSide:false,
    destination:[-2,3],placements:[[0,0],[-2,3],[0,-4],[-2,3]],prefix:3,remainingUnits:1,
    expectedColoredPixels:[[4,5,2],[5,7,3]],referenceBox:[12,4,17,7],exampleBox:[4,12,8,15],worldBox:[0,0,10,10]};
  assert.match(decide(k,f,c)?.reason!,/part 4 of 4 goes in front of part 2.*row 8, column 5/);
  assert.equal(decide(k,{...f,placements:[[0,0],[2,3],[0,-4],[-2,3]]},c),undefined);
  assert.equal(decide(k,{...f,faceColor:3},c),undefined);
  assert.equal(decide(k,f,click(5,7)),undefined);
});

test('a projected contact requires a single path with the right origin, first step and length',()=>{
  const f={kind:'tracked',rank:{criterion:'contact_breadth_first'},before:{actor:[7,4],peer:[5,7]},
    projected:{actor:[7,5],peer:[4,7]},forecast:{},routeLength:3,routeGoal:'contact'};
  const p:Point[]=[[7,4],[7,5],[6,5],[5,5]], c=press(2);
  const intent=decide(tracking,f,c,[p]);
  assert.match(intent?.reason!,/Down.*\(7, 5\).*\(5, 5\).*3 moves/);
  assert.match(intent?.expectation!,/left from \(5, 7\) to \(4, 7\)/);
  assert.equal(decide(tracking,f,c),undefined);
  assert.equal(decide(tracking,f,c,[p,p]),undefined);
  assert.equal(decide(tracking,f,c,[p.slice(0,-1)]),undefined);
  assert.equal(decide(tracking,f,c,[[[7,4],[6,4],[6,5],[5,5]]]),undefined);
  assert.equal(decide(tracking,f,press(1),[p]),undefined);
});

test('a push distinguishes the projected obstacle landing from the tile freed for the piece',()=>{
  const f={kind:'chase',mechanism:'push',verified:true,rank:[{input:'ACTION3',status:'projected',landing:[6,7]}],
    before:{actor:[8,7],obstacles:[[6,7],[2,4]]},projected:{actor:[6,7],obstacles:[[4,7],[2,4]]},
    forecast:{targetMotion:{from:[5,1],to:[7,1],ref:'prior'}},routeLength:2,routeGoal:'contact'};
  const c=press(3), path:Point[][]=[[[8,7],[6,7],[6,5]]];
  assert.match(decide(tracking,f,c,path)?.reason!,/earlier observation.*Left should push.*\(6, 7\) to \(4, 7\)/);
  assert.equal(decide(tracking,{...f,projected:{...f.projected,obstacles:[[4,7],[2,2]]}},c,path),undefined);
  assert.equal(decide(tracking,{...f,verified:false},c,path),undefined);
});

test('a transfer locates its slot in pixels without mixing inventory cells with board pixels',()=>{
  const f={kind:'pick',projectedRoute:true,input:'ACTION5',current:[2,5],target:[2,5],expected:[2,5],
    beforeEnergy:9,afterEnergy:8,remaining:3,freeSlots:1,slotBoxes:[[1,12,4,15],[7,12,10,15]],
    inventoryBefore:[0,null],inventoryAfter:[0,1],objectIndex:1,objectAt:[2,5],objectColor:3,crossing:[4,1]};
  const intent=decide(access,f,press(5));
  assert.match(intent?.reason!,/row 3, column 6.*row 5, column 2.*Space.*slot 2.*pixel row 14, column 9/);
  assert.equal(decide(access,{...f,inventoryAfter:[1,null]},press(5)),undefined);
  assert.equal(decide(access,{...f,freeSlots:2},press(5)),undefined);
  assert.equal(decide(access,{...f,afterEnergy:14},press(5)),undefined);
});

test('a reusable object must still be in its slot after the projected crossing',()=>{
  const f={kind:'unlock',reusable:true,projectedRoute:true,input:'ACTION4',current:[4,3],target:[4,4],expected:[4,4],
    beforeEnergy:8,afterEnergy:7,remaining:2,freeSlots:0,slotBoxes:[[3,14,6,16]],
    inventoryBefore:[0],inventoryAfter:[0],objectIndex:0,objectColor:2,crossing:[4,4]};
  assert.match(decide(access,f,press(4))?.expectation!,/stay in slot 1/);
  assert.equal(decide(access,{...f,inventoryAfter:[null]},press(4)),undefined);
  assert.match(decide(access,{...f,reusable:false,inventoryAfter:[null]},press(4))?.expectation!,/leave slot 1/);
});

test('a moving room carries the opening now, while the later crossing is still conditional',()=>{
  const room={index:1,width:8,height:6,before:[2,2,9,7],after:[3,2,10,7]};
  const f={kind:'opening',command:'ACTION4',room,openingRoom:room,shortest:true,routeLength:4,
    carried:1,carriedRooms:[2],opening:{before:[2,3],after:[3,3],projected:[5,4]},source:{before:[5,4],after:[6,4]},exit:[12,6]};
  const intent=decide(route,f,press(4));
  assert.match(intent?.reason!,/enclosed room.*row 4, column 4 now.*row 5, column 6 later/);
  assert.match(intent?.expectation!,/source at row 5, column 7/);
  assert.equal(decide(route,{...f,opening:{...f.opening,after:[7,4]}},press(4)),undefined);
  assert.equal(decide(route,{...f,carriedRooms:[]},press(4)),undefined);
});

test('a finite sequence without a period motivates waiting, never a guaranteed crossing',()=>{
  const f={kind:'sample',lit:0,origin:[6,4],target:[6,4],goal:[8,2],route:[],routeLength:0,
    samples:3,period:null,pauseFrames:2,timing:{samples:['a','b','c'],period:0,waitTicks:2},
    scene:{actor:[6,4],goal:[8,2],guards:{boxes:[[1,3,2,4],[4,7,5,8]]}}};
  const intent=decide(lights,f,press(5));
  assert.match(intent?.reason!,/3 observations.*not yet confirmed.*Space.*another 2 frames/);
  assert.match(intent?.expectation!,/row 5, column 7.*2 patrols/);
  assert.equal(decide(lights,{...f,period:2},press(5)),undefined);
  assert.equal(decide(lights,{...f,samples:6},press(5)),undefined);
  assert.equal(decide(lights,{...f,target:[5,4]},press(5)),undefined);
});

test('a linked token can be chosen from two matches only in the recorded inventory order',()=>{
  const k='slots.select_matching_token', c=click(6,8);
  const f={stage:'select_matching_token',targets:[2,'call:3'],contents:[2,null],slot:1,source:1,
    matchingSources:[1,2],sourceBox:[5,7,7,9],slotBox:[3,4,6,5],active:null,available:[false,true,true],
    expectedContents:[2,null],expectedAvailable:[false,true,true],expectedActive:1};
  assert.match(decide(k,f,c)?.reason!,/linked sequence.*slot 2.*first of 2 available matches/);
  assert.equal(decide(k,{...f,matchingSources:[2,1]},c),undefined);
  assert.equal(decide(k,{...f,matchingSources:[1,1]},c),undefined);
  assert.equal(decide(k,{...f,expectedContents:f.targets},c),undefined);
  assert.equal(decide(k,f,click(4,4)),undefined);
});

test('submission needs a complete exact match and the supported control',()=>{
  const k='slots.submit_completed_sequence';
  const f={stage:'submit_completed_sequence',contents:[1,'call:3'],targets:[1,'call:3'],active:null,submit:'ACTION5'};
  assert.match(decide(k,f,press(5))?.reason!,/2 slots.*1 linked sequence.*Space/);
  assert.equal(decide(k,{...f,contents:[1,null]},press(5)),undefined);
  assert.equal(decide(k,{...f,contents:[2,'call:3']},press(5)),undefined);
  assert.equal(decide(k,f,press(2)),undefined);
  assert.equal(objectIntent({criterion:k,facts:f,evidence:[]},press(5),palette),undefined);
});
