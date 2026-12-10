import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {measureNativeObservation,publicFrameHash} from './src/logos-engine/v6-native-observer.ts';
import {extractFields,acceptsConstraint} from './src/logos-engine/v6-field-constraints.ts';
import {readBinaryField,solveBinaryField,binaryChanges,followsBinaryEffect} from './src/sic/binary-field-effects.ts';

const fixture=JSON.parse(gunzipSync(Buffer.from(readFileSync(new URL('./ft09-public-returns.b64',import.meta.url),'utf8'),'base64')).toString());
const proof=JSON.parse(readFileSync(new URL('./ft09-g-editorial-source-proof.json',import.meta.url),'utf8'));
const publicRows=new Map(fixture.examples.map(row=>[row.sequence,row]));
const records=[];
for(const example of proof.examples.filter(e=>e.level===6)){
 const row=publicRows.get(example.sequence), facts=example.choice.facts;
 const hashesMatch=createHash('sha256').update(JSON.stringify(row.before)).digest('hex')===example.publicBeforeSha256
  && createHash('sha256').update(JSON.stringify(row.after)).digest('hex')===example.publicAfterSha256;
 assert.ok(hashesMatch);
 const frame=row.before.frame;
 const observation=await measureNativeObservation({frame_rows:frame,frame_hash:await publicFrameHash(frame),level:6,levels_completed:5,state:row.before.state,palette:row.before.palette,available_action_refs:['ACTION6']},example.sequence,'analyst-ft09-l6');
 const fields=[...extractFields(observation,frame),...extractFields(observation,frame,[3,3])].filter(field=>JSON.stringify(field.size)===JSON.stringify(facts.alignment.cellSize)&&JSON.stringify(field.pitch)===JSON.stringify(facts.alignment.pitch));
 const binary=fields.map(field=>readBinaryField(field,facts.alignment)).find(field=>field&&field.constraints.has(facts.address));
 assert.ok(binary);
 let comparison;
 const solution=solveBinaryField(binary,c=>comparison=c);
 assert.ok(solution);
 const values=new Map();
 for(const control of solution)for(const {box:[x,y],to} of binaryChanges(binary,control,values))values.set([x,y].join(','),to);
 const mismatch=(vs)=>[...binary.constraints].filter(([a,c])=>!acceptsConstraint(c,vs?.get(a)??c.actual)).length;
 assert.equal(mismatch(values),0);
 const control=binary.controls.find(c=>c.address===facts.address);
 assert.ok(control);
 const changes=binaryChanges(binary,control);
 assert.deepEqual(changes,facts.binary.changes);
 const returnedFrame=example.officialCompletion?row.after.frames.find(f=>followsBinaryEffect(facts.fieldBox,changes,frame,f)):row.after.frame;
 assert.ok(returnedFrame&&followsBinaryEffect(facts.fieldBox,changes,frame,returnedFrame));
 const omitted=new Map(values);
 for(const {box:[x,y],to} of binaryChanges(binary,control,values))omitted.set([x,y].join(','),to);
 const projected=new Map(changes.map(c=>[c.box.slice(0,2).join(','),c.to]));
 records.push({sequence:example.sequence,criterion:example.choice.criterion,controls:binary.controls.length,constraints:binary.constraints.size,comparison,selectedCurrentSolution:solution.map(c=>c.address),chosenControl:facts.address,changes,mismatchesBefore:mismatch(),mismatchesAfter:mismatch(projected),omittedControlMismatches:mismatch(omitted),tradeoffs:facts.binary.tradeoffs,publicHashesMatch:hashesMatch,publicFootprintVerified:true,officialCompletion:example.officialCompletion});
}
const result={kind:'current_source_function_check_on_retained_public_frames_not_native_replay',sourceCommit:'6f7c4cda8648ab2e91ac9b6a4273764de80da0fc',fixtureSource:fixture.sourceSha,fixtureSourceDirty:fixture.sourceDirty,proofSource:proof.sourceSha,proofSourceDirty:proof.sourceDirty,records,assertionsPassed:true};
writeFileSync(new URL('./ft09-l6-functional-check.json',import.meta.url),JSON.stringify(result,null,2));
console.log(JSON.stringify({...result,records:records.map(({selectedCurrentSolution,changes,tradeoffs,...r})=>r)},null,2));
