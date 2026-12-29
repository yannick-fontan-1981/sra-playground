import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {inspect,decode} from './distill-records.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {ObligationStudy} from '../../src/gsa/factors/obligation-study.mjs';
import {sitesOnChart,recordContact,scoreSites} from '../../src/gsa/factors/contact-intent.mjs';

export function compareHere(table,sites,history,expected){
  if(sites.size<2||!history.length||!sites.has(expected))return;
  const scores=scoreSites(sites,history);
  const correct=scores.get(expected);
  for(const k of ['uniform','shape','colour','whole','context','roles','shared','direct','recent']){
    const r=table[k]??={opportunities:0,candidates:0,ties:0,unique:0,right:0,top:0,better:0,worse:0};
    r.opportunities++;r.candidates+=sites.size;
    const value=x=>k==='uniform'?0:x[k];
    const best=Math.max(...[...scores.values()].map(value));
    const hits=[...scores.values()].filter(t=>value(t)===best);
    const yes=value(correct)===best;
    const p=yes?1/hits.length:0;
    r.ties+=Number(hits.length>1);r.unique+=Number(hits.length===1);
    r.right+=Number(yes&&hits.length===1);
    r.top+=p;r.better+=Number(p>1/sites.size);r.worse+=Number(p<1/sites.size);
  }
}
export function study(cases){
  const totals={sequences:0,movement:0,eligible:0,contact:0,opening:0,changing:0,
    origins:0,repeated:0,prior:0,support:0,stable:0},near={},early={};
  for(const {trace,source}of cases){
    inspect(source,trace);
    const track=new ObligationStudy(),history=[];
    let prior,original,live=0;
    for(const [i,t]of trace.events.entries()){
      if(typeof t.d==='string'){
        track.boundary();prior=original=undefined;continue;
      }
      const c={d:t.d,p:t.xy};
      const frame=e=>scan(decode(e.frame,e.w));
      const s=prior??frame(t);
      const n=!t.credit&&trace.events[i+1]?frame(trace.events[i+1]):undefined;
      if(t.credit){
        totals.sequences++;
        if(move(t.d))totals.movement++;
        const end=recordContact(track,s,c);
        const sample=end?.sample;
        if(end)totals.eligible++;
        if(sample){
          totals.contact++;
          if(!history.length)totals.origins++;
          else{
            totals.prior++;
            if(!live++)totals.repeated++;
            compareHere(near,end.sites,history,end.expected);
          }
          if(original&&original.i<i){
            totals.opening++;
            const visible=original.sites.get(end.expected);
            if(visible){
              totals.support++;
              const at=end.sites.get(end.expected);
              if(visible.terms.grouping===at.terms.grouping)totals.stable++;
              else totals.changing++;
              compareHere(early,original.sites,history,end.expected);
            }
          }
          history.push(sample);
        }
        original=undefined;
      }
      track.observe(s,n,c,t.credit);
      if(!t.credit&&n&&!original&&track.body&&track.observations>=2)
        original={i:i+1,sites:sitesOnChart(n,track.body,track.steps(),track.floors)};
      prior=n;
    }
  }
  return {scope:'successful episodes only. Contact inferred from the last incoming direction, never an observed goal.',
    inputs:digest(cases.map(t=>t.source.hash)),totals,near,early};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=study(approved()),file=evidence+'U361a-contacts.json';
  console.log(JSON.stringify(r.totals));
  for(const [k,t]of Object.entries(r.early))
    console.log(k,t.opportunities,(100*t.top/t.opportunities).toFixed(2),t.unique,t.right,t.better,t.worse);
  if(process.argv.includes('--save'))save(file,r);
  else assert.deepEqual(read(file),r);
}
