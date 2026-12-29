import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {inspect,decode} from './distill-records.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {MotionEvents} from '../../src/gsa/factors/couplings.mjs';
import {chartContact,initialChart} from '../../src/gsa/factors/chart-intent.mjs';
import {election,intentCounts} from '../../src/gsa/factors/contact-destination.mjs';
import {compareHere} from './terminal-contact-study.mjs';
import {ObligationStudy} from '../../src/gsa/factors/obligation-study.mjs';
import {recordContact} from '../../src/gsa/factors/contact-intent.mjs';

export function examine(cases){
  const totals={sequences:0,movement:0,tracked:0,site:0,opening:0,earlier:0,changed:0,
    distinct:0,prior:0,wholeOnly:0,partOnly:0,either:0,both:0,same:0};
  const near={},early={},backward={},pairedLate={},pairedOpening={};
  const compared={eligible:0,late:0,early:0,agreement:0,correct:0,wrong:0,onlyEarly:0,onlyLate:0,disputed:0};
  for(const {trace,source}of cases){
    inspect(source,trace);
    const track=new ObligationStudy(),late=[],start=[];
    let sensor=new MotionEvents(),prior,original;
    for(const [i,t]of trace.events.entries()){
      if(typeof t.d==='string'){
        sensor=new MotionEvents();track.boundary();prior=original=undefined;continue;
      }
      const c={d:t.d,p:t.xy},frame=e=>scan(decode(e.frame,e.w));
      const s=prior??frame(t);
      const next=trace.events[i+1],n=!t.credit&&next?frame(next):undefined;
      if(t.credit){
        totals.sequences++;totals.movement+=Number(move(t.d));
        const end=chartContact(s,c,sensor.selected,original);
        const old=recordContact(track,s,c);
        const a=!!old?.sample,b=!!end?.sample;
        totals.either+=Number(a||b);totals.both+=Number(a&&b);
        totals.wholeOnly+=Number(a&&!b);totals.partOnly+=Number(!a&&b);
        if(a&&b){
          const loc=old.expected.split(',').map(Number);
          const target=end.sites.get(end.expected).source;
          totals.same+=Number(loc.every((x,j)=>2*Math.abs(x-target[j])<=sensor.selected.d));
        }
        if(end){
          totals.tracked++;
          if(end.sample){
            totals.site++;
            if(!late.length)totals.distinct++;
            else{
              totals.prior++;compareHere(near,end.sites,late,end.expected);
            }
          }
          if(original&&original.i<i){
            totals.opening++;
            if(end.first){
              totals.earlier++;
              if(end.earlier.terms.shape!==end.sites.get(end.expected)?.terms.shape)totals.changed++;
              compareHere(early,original.sites,late,end.expected);
              compareHere(backward,original.sites,start,end.expected);
              if(late.length&&start.length&&original.sites.size>=2){
                compareHere(pairedLate,original.sites,late,end.expected);
                compareHere(pairedOpening,original.sites,start,end.expected);
                const choice=h=>election(original.sites,h,intentCounts())?.site.name;
                const a=choice(late),b=choice(start);
                compared.eligible++;
                if(a)compared.late++;
                if(b)compared.early++;
                if(a&&b){
                  if(a!==b)compared.disputed++;
                  else compared.agreement++;
                }
                if(a&&!b)compared.onlyLate++;
                if(b&&!a)compared.onlyEarly++;
                if((a||b)&&(!a||!b||a===b))compared[(a||b)===end.expected?'correct':'wrong']++;
              }
              start.push(end.first);
            }
          }
          if(end.sample)late.push(end.sample);
        }
        original=undefined;sensor=new MotionEvents();
      }else{
        sensor.see(s,n,c,i);
        if(!original&&n&&sensor.selected){
          const view=initialChart(n,sensor.selected);
          if(view)original={...view,i:i+1};
        }
      }
      track.observe(s,n,c,t.credit);
      prior=n;
    }
  }
  return {scope:'successful histories. Adjacent cell on last direction, not a verified goal.',
    inputs:digest(cases.map(t=>t.source.hash)),totals,near,early,backward,pairedLate,pairedOpening,compared};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=examine(approved()),file=evidence+'U361b-contacts.json';
  console.log(JSON.stringify(r.totals));
  for(const k of Object.keys(r.early))console.log(k,...[r.near,r.early,r.backward].map(t=>{
    const m=t[k];return [m.opportunities,(100*m.top/m.opportunities).toFixed(2),m.unique,m.right].join('/');
  }));
  if(process.argv.includes('--save'))save(file,r);
  else assert.deepEqual(read(file),r);
}
