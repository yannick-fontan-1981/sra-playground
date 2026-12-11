import {readFileSync,writeFileSync,createReadStream} from 'node:fs';
import {createInterface} from 'node:readline';
import {createHash} from 'node:crypto';
import {createGunzip,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {resultClauses,resolutionSentence} from '../../../../src/sic/resolution-language-en.ts';
const [dir,out]=process.argv.slice(2);
const reviews=readFileSync(join(dir,'reviews-c8.json.gz'));
assert.equal(createHash('sha256').update(reviews).digest('hex'),'c67494ecd53412f1972e2cc83166091a6a25f8aa72db9d26b30484cf450db978');
const previous=JSON.parse(gunzipSync(reviews)).comparisons;
console.log('FIELDS',JSON.stringify(Object.fromEntries(previous.map(r=>[r.game+'/'+r.sequence,Object.keys(r.fields).filter(k=>r.fields[k].candidate!=null)]))));
const cases=JSON.parse(readFileSync(join(dir,'field-review-viewer.json'))).cases;
const range=(first,last)=>Array.from({length:last-first+1},(_,i)=>i+first);
const scope={RE86:[...range(1,73),...range(74,78),...range(135,139),...range(263,265),...range(269,274),356],
 CWSE:range(112,115),BP35:range(4,7),SK48:[51,52,53,92,93,94,95,220],SS07:[347,367,368]};
for(const [game,window] of Object.entries(scope)){
 const stream=createReadStream(join(dir,game,'native.jsonl.audit.jsonl.gz')).pipe(createGunzip());
 const results=[];
 for await(const line of createInterface({input:stream})){
  const row=JSON.parse(line), n=row.sequence;
  if(row.kind!=='action'||(!window.includes(n)&&game!=='RE86'))continue;
  const {summary:s,publicBefore:b,publicAfter:a,receipt:r}=row;
  const {choice:c}=s, f=c.facts;
  const shown=cases.find(x=>x.game===game&&x.sequence===n).expected;
  const prior=previous.find(x=>x.game===game&&x.sequence===n);
  if(prior)for(const [k,v] of Object.entries(prior.fields))assert.deepEqual(v.display,shown[k]);
  const deltas=b.frame.flatMap((l,j)=>l.flatMap((v,i)=>v===a.frame[j][i]?[]:[[i+1,j+1,v,a.frame[j][i]]]));
  const item={n,level:row.level,criterion:c.criterion,guard:r.nativeCheck,frames:a.frames?.length,changed:deltas.length,
    texts:[s.rationale,s.expected,s.result],display:Object.values(shown).map(v=>v.text),facts:f,
    older:resultClauses(s).map(x=>resolutionSentence(x,b.palette,c)),deltas,receipt:r};
  if(game==='RE86'){
    const ink=f.display?.highlightInk;
    const pts=fr=>fr.flatMap((l,j)=>l.flatMap((v,i)=>v===ink?[[i,j]]:[]));
    const [[x,y]=[]]=pts(b.frame), [[u,v]=[]]=pts(a.frame);
    const assignment=f.assignment?.sites??[], color=f.display?.pieceInk, dx=u-x,dy=v-y;
    const assigned=(i,j)=>assignment.some(([p,q])=>p===i&&q===j);
    const summary={n,level:row.level,reason:c.criterion,matched:r.nativeCheck.matched,from:[x,y],to:[u,v],
     ink,color,delta:deltas.length,display:shown.result.status,mode:f.mode};
    if(n<=40||[74,75,76,77,135,136,137,138,356].includes(n)){
      summary.pairs={};
      for(const [i,j,h,k] of deltas) {
        if(a.frame[j-1+dy]?.[i-1+dx]===h&&b.frame[j-1+dy]?.[i-1+dx]!==h){
          const ps=(summary.pairs[h]??=[0,0,0,0,0]);ps[0]++;
          ps[1]+=+(i-1<x);ps[2]+=+(i-1>x);ps[3]+=+(j-1<y);ps[4]+=+(j-1>y);
        }
      }
      summary.last=deltas.filter(([i,j])=>j===b.frame.length);
    }
    if(f.mode==='cycle')summary.changed=deltas.slice(0,5);
    if(f.mode==='move'&&shown.result.status==='prewritten'){
      summary.overlap=assignment.map(([i,j])=>[i,j,b.frame[j-dy]?.[i-dx]===color&&!assigned(i-dx,j-dy),a.frame[j][i]]);
      summary.residual=[];
      b.frame.forEach((l,j)=>l.forEach((z,i)=>{
        if(z===color&&!assigned(i,j)&&a.frame[j+dy]?.[i+dx]!==color)summary.residual.push([i,j]);
      }));
      summary.unseen=f.display.unobservedSupportPixels;
      summary.legacy=s.result;
    }
    if((n<41||shown.result.status==='prewritten')&&['move','cycle','acquire','calibrate'].includes(f.mode))console.log('MARKS',JSON.stringify(summary));
    if(!window.includes(n))continue;
  }
  results.push(item);
  if((game==='RE86'&&[15,74,135].includes(n))||(game==='SK48'&&[93,94].includes(n))||
     (game==='BP35'&&[5,6].includes(n))||(game==='CWSE'&&[113,114].includes(n))){
    console.log('RECEIPT',game,n,JSON.stringify({keys:Object.keys(s),guard:r.nativeCheck,keysR:Object.keys(r),returned:s.reasoning.result,proof:s.reasoning.observation,measures:r.motion??r.translations}).slice(0,7500));
    if(game==='SK48'){
      const boxes=f.terminal.contactBoxes;
      const crop=(fr,[l,t,r,bot])=>fr.slice(t-1,bot+2).map(row=>row.slice(l-1,r+2).join(','));
      console.log('CROPS',n,JSON.stringify([b.frame,...a.frames].map(fr=>[crop(fr,boxes.piece),crop(fr,boxes.marker)])));
      console.log('DELTA',n,JSON.stringify(deltas));
    }
  }
  if(false){
    const detail={...item,receipt:undefined,guard:[r.nativeCheck?.reason,r.nativeCheck?.matched],deltas:deltas.length<6?deltas:undefined,
      facts:game==='RE86'&&![8,15,74,135].includes(n)?[f.mode,f.display?.pieceInk,f.cursor,f.to,f.from,f.knownSelector]:[8,15,74,135,113,114,5,6,52,93,94].includes(n)?f:undefined};
    if(game==='RE86'&&n>=263)continue;
    console.log('WINDOW',game,JSON.stringify(detail));
  }
 }
 assert.deepEqual(results.map(r=>r.n),window);
 writeFileSync(join(out,game+'.json'),JSON.stringify(results));
}
