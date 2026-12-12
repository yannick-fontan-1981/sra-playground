import assert from 'node:assert/strict';
import test from 'node:test';
import {inputChoiceRationale} from '../src/sic/choice-input-rationale.ts';
import {renderSentence} from '../src/sic/reasoning-english.ts';
const ref='sample:epoch:1:revision:1:frame:1234567890abcdef';
const direct=(keys,options,palette,rows)=>{
 const [probe,alternative]=keys;
 const order={probe,alternative,criterion:'encounter_order',witnessedReturns:0,alternativeReturns:0,
   otherInputs:keys.length-1,nearestAlternatives:keys.slice(1).map(action=>({action,deferred:false,returns:0}))};
 return inputChoiceRationale(order,0,null,new Map(keys.map((key,i)=>[key,options[i]])),[ref],'current',palette,rows);
};
test('a shared name is ambiguous only if both inks are in the observed image',()=>{
 const palette=['#BAA0E8','#8CCDAB','#FFFFFF','#000000'];
 const choices=['ACTION6:0,0','ACTION6:2,0'];
 const options=choices.map((_,i)=>({marker:false,repeated:false,box:[i*2,0,i*2+1,0],shape:{area:2,color:i},
   command:{action_ref:'ACTION6',data:{x:i*2,y:0}}}));
 const text=(opts,rows)=>renderSentence(direct(choices,opts,palette,rows).clause,palette);
 assert.match(text(options,[[0,0,1,1]]),/lavender.*mint green/);
 const simple=structuredClone(options);simple[1].shape.color=2;
 assert.doesNotMatch(text(simple,[[0,0,2,2]]),/lavender|mint green/);
 const repeated=structuredClone(options);repeated[0].repeated=true;
 assert.doesNotMatch(text(repeated,[[0,0,1,1]]),/lavender|mint green/);
});
test('the full directional comparison requires an actual outline, not a solid block',()=>{
 const keys=['ACTION1','ACTION2','ACTION3','ACTION4'];
 const options=keys.map(action_ref=>({marker:false,repeated:false,command:{action_ref,data:{}},box:null}));
 const describe=rows=>renderSentence(direct(keys,options,[],rows).expected);
 const rows=[[1,1,1,1,1],[1,0,0,0,1],[1,1,1,1,1]];
 assert.match(describe(rows),/positions and the appearance/);
 rows[1].fill(1);
 assert.doesNotMatch(describe(rows),/positions and the appearance/);
});
