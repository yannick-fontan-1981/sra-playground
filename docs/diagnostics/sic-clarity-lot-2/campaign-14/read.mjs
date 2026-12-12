import {createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
import fs from 'node:fs';
import {geometricComponents} from '../../../../src/logos-engine/v6-native-observer.ts';
const before=JSON.parse(fs.readFileSync('/tmp/results/before.json'));
for await(const line of createInterface({input:fs.createReadStream('/tmp/actions.gz').pipe(createGunzip())})){
 const row=JSON.parse(line), n=row.sequence;
 if(row.kind!=='action'||n<16||n>64||n===32)continue;
 const {summary:s,publicBefore:b,publicAfter:a,receipt:r}=row,c=s.choice,f=c.facts;
 const comps=m=>geometricComponents(m).filter(x=>x.bbox[2]-x.bbox[0]<32&&x.bbox[3]-x.bbox[1]<38).map(x=>[x.color,...x.bbox,x.mask?.length]).slice(0,15);
 console.log('POS',n,JSON.stringify([f.phase,r.nativeCheck?.reason,r.nativeCheck?.matched,r.frameCount,r.toLevel,r.fromLevel,comps(b.frame),comps(a.frame),s.result?.slice?.(0,140)]));
 if(n===25)console.log('DEPOSIT',JSON.stringify([r.nativeCheck,Object.keys(s),r.publicBoundary]).slice(0,1300));
}
