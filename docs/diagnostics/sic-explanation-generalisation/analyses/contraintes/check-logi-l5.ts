import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {measureNativeObservation,publicFrameHash} from './src/logos-engine/v6-native-observer.ts';
import {measureLogicCascade,readCascade,chooseCascade} from './src/sic/logic-cascade.ts';

const source=JSON.parse(readFileSync(new URL('./logi-l5-source-fixtures.json',import.meta.url),'utf8'));
const observation=await measureNativeObservation({frame_rows:source.rows[0].frame,frame_hash:await publicFrameHash(source.rows[0].frame),level:5,levels_completed:4,state:'NOT_FINISHED',available_action_refs:['ACTION6']},0,'analyst-logi-l5');
const layout=measureLogicCascade(observation,source.rows[0].frame);
assert.ok(layout);
assert.equal(layout.terminals?.length,3);
const samples=[];
const decisions=[];
for(const [index,row] of source.rows.entries()){
 const current=readCascade(row.frame,layout);
 assert.ok(current);
 assert.equal(current.setting,row.setting);
 assert.deepEqual(current.active.map(Number),row.actualOutputs);
 samples.push(current);
 const choice=index<source.rows.length-1 ? chooseCascade(row.frame,layout,samples,current,[],80-index) : null;
 if(index<source.rows.length-1){assert.ok(choice);assert.equal(choice.setting,source.rows[index+1].setting);}
 decisions.push({setting:row.setting,inputBits:row.inputBits,actualOutputs:row.actualOutputs,samples:samples.length,choice});
}
const result={kind:'current_source_function_check_on_reconstructed_public_frames_not_native_replay',sourceCommit:source.sourceCommit,layout,decisions,assertionsPassed:true};
writeFileSync(new URL('./logi-l5-functional-check.json',import.meta.url),JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
