import assert from 'node:assert/strict';
import test from 'node:test';
import {forecasts,outcome,statistics} from '../../scripts/unified/graduate-contributions.mjs';

function display(){
 return {model:{
     table:[[[0],[1]],[[0],[1]]],target:[2],
     controls:[{command:{d:6,p:[0,0]},select:0},{command:{d:6,p:[1,1]},select:1},
       {command:{d:1},delta:[1,0],when:0},{command:{d:1},delta:[0,1],when:1}]},
   current:{values:[0,1],selected:0,measures:[1]},
   effects:new Map(),goals:[{relation:'sum'},{relation:'direction'}]};
}

test('projections cover the applicable interventions including idle choices, without revealing the outcome',()=>{
 const a=display(),proposals=forecasts(a,'sum',[6,1]);
 assert.equal(proposals.length,3);
 assert.equal(proposals[0].stationary,true);
 assert.deepEqual(proposals[0].expected,a.current);
 assert.deepEqual(proposals[1].expected,{...a.current,selected:1});
 assert.equal(proposals[2].expected,'credit');
 assert.deepEqual(proposals[2].rivals.map(t=>t.measures),[[2],[1]]);
 assert.deepEqual(forecasts(a,'sum',[6]),proposals.slice(0,2));
 assert.deepEqual(a,display());
 a.model.controls.push(a.model.controls[0]);
 assert.throws(()=>forecasts(a,'sum',[6,1]));
});

test('a stationary alternative, a mistaken credit and an unreadable image have different verdicts',()=>{
 const a=display(),[idle,change,win]=forecasts(a,'sum',[6,1]);
 const n={frame:[[1]],frames:[[[1]]],state:'NOT_FINISHED'};
 const matched=outcome({read:()=>a.current},idle,n,false);
 const incorrect=outcome({read:()=>a.current},win,n,false);
 const missing=outcome({read:()=>undefined},change,n,false);
 const credit=outcome({},win,n,true);
 const loss=outcome({},win,{...n,state:'GAME_OVER'},false);
 const {factual:f,branches:b}=statistics([{main:credit,branches:[matched,incorrect,missing,loss]}],{});
 assert.equal(f.correctWins,1);
 assert.equal(f.discriminating,1);
 assert.equal(b.match,1);
 assert.equal(b.correctIdle,1);
 assert.equal(b.unreadable,1);
 assert.equal(b.error,2);
 assert.equal(b.expectedWins,2);
 assert.equal(b.correctWins,0);
});
