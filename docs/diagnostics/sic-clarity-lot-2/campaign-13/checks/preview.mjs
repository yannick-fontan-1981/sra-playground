import {readFileSync} from 'node:fs';
import {createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
import {createReadStream} from 'node:fs';
import {measureCompartments as layout,readInhabitants,openGates,gateRegion} from '../../../../../src/sic/compartment-growth.ts';
import {measurementStream} from '../../../../../scripts/sic-measured-observation.mjs';
import {planReading} from '../../../../../src/sic/resolution-explanation-migration.ts';
import {resolutionSentence} from '../../../../../src/sic/resolution-language-en.ts';
const [dir,base]=process.argv.slice(2);
const rows=JSON.parse(readFileSync(new URL('../../campaign-12/checks/proofs.json',import.meta.url))).display.doubleOrange;
for(const game of new Set(rows.map(r=>r.game))){
 const ids=rows.filter(r=>r.game===game && (r.decisive||game==='UPST'&&[26,43].includes(r.sequence)||game==='COLM'&&r.sequence===56||game==='BP35'&&r.sequence===311));
 if(!ids.length)continue;
 const measure=measurementStream();
 for await(const line of createInterface({input:createReadStream(dir+'/'+game+'/native.jsonl.audit.jsonl.gz').pipe(createGunzip())})){
 const r=JSON.parse(line);
 if(r.kind!=='action') continue;
 const obs=measure(r).reasoning.observation;
 const row=ids.find(x=>x.sequence===r.sequence);
 if(!row)continue;
 const {summary:s,publicBefore:b,publicAfter:a}=r,c=s.choice,f=c.facts;
 const knownEvidence=new Set([...c.evidence,r.decisionRef,...(c.continuation?[c.continuation.observationRef]:[])]);
 const options=row.fields.map(field=>field==='result'?resolutionSentence(obs,b.palette,c):planReading({gameCode:r.game,choice:c,knownEvidence,field,projectedPaths:s.projectedPaths,legacy:field==='reason'?s.rationale:s.expected,palette:b.palette,clause:field==='reason'?s.reasoning.why:s.reasoning.expected})?.text);
 console.log('OPTION='+JSON.stringify([game,r.sequence,c.criterion,r.receipt.nativeCheck.matched,options,c.evidence.length,knownEvidence.size,r.receipt.frameCount,r.receipt.publicResponse?.commandsUnchanged]));
 if(game==='UPST'){
 const l=layout(b.frame);
 if(!l||!f.feeding)continue;
 const reg=gateRegion(f.rooms[0],[...openGates(l,b.frame),f.feeding[0].gate]);
 for(const g of [b.frame,a.frame])console.log('ROOM='+JSON.stringify([r.sequence,readInhabitants(l,g).filter(i=>reg.has(i.room)).map(i=>i.color+'#'+i.area+'@'+[i.box[0]+1,i.box[1]+1])]));
 }
 if(game==='BP35')console.log('GRAVITY='+JSON.stringify([r.sequence,{...f,scene:{...f.scene,tiles:undefined}},r.receipt.nativeCheck.reason,s.rationale,s.expected,s.result]));
 }
}
