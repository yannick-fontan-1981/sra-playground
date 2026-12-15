import { readFileSync } from 'node:fs';
import { geometricComponents } from '../../../../src/logos-engine/v6-native-observer.ts';
import { compose, reviewStep } from '../../../../src/sic/algebra/transitions.ts';
import { forecast } from '../03/forecast.mjs';

const {limits} = JSON.parse(readFileSync(new URL('protocol.json',import.meta.url)));
export const directions = new Map([['ACTION1',[0,-1]],['ACTION2',[0,1]],['ACTION3',[-1,0]],['ACTION4',[1,0]]]);

// A monochrome silhouette is a public measurement, not an object identity.
// Discard repeated signatures on either side, even at the previous position.
function unique(frame) {
  const seen=new Map();
  for(const c of geometricComponents(frame)) {
    const key=JSON.stringify([c.color,c.scale,c.normalized]);
    seen.set(key,seen.has(key)?null:c.bbox);
  }
  return seen;
}
function context([x,y,r,b],frame,input) {
  const [dx,dy]=directions.get(input);
  const col=dx<0?x-1:dx>0?r+1:(x+r)>>1, line=dy<0?y-1:dy>0?b+1:(y+b)>>1;
  return {input,ahead:frame[line]?.[col]??'edge'};
}
const displacement=(a,b)=>JSON.stringify([b[0]-a[0],b[1]-a[1]]);

export function tracker(tracking, inspect, {evaluate = (h,q,b) => forecast(h,q,b), measured} = {}) {
  const locate=tracking?.locate ?? unique;
  let subject, history=[],scope,revision=0;
  const reset=()=>{subject=undefined;history=[];tracking?.reset();};
  return {
    reset,
    prepare(ticket,board) {
      const {actionRef:input,observationRef:source,id}=ticket;
      const domain=source.split(':revision:')[0];
      if(scope!==domain) { reset(); scope=domain; }
      const directional=directions.has(input);
      // An interaction can rotate or transport an existing subject. Track
      // its return without teaching it as a directional example.
      if(!directional && !(tracking?.begin && input==='ACTION5')) {reset();return {end:()=>({status:'outside'})};}
      const left=(tracking?.begin??locate)(board.frame), role=subject, box=left.get(role);
      inspect?.(box,role);
      const before=directional && box ? context(box,board.frame,input) : undefined;
      const query={command:'direction',role,scope,asOf:revision};
      const fit=before && evaluate(tracking?.examples?.(history,box.join(),input)??history,query,before,box,history);
      const answers=fit?.value.answers??[];
      const plan=before && compose(source,{x:box[0],y:box[1]},[{
        input,when:{},preserve:[],evidence:answers.flatMap(a=>a.sources??[]),
        effects:state=>answers.map(a=>{
          if(a.outcome===undefined)return;
          const [dx,dy]=JSON.parse(a.outcome);
          return {x:state.x+dx,y:state.y+dy};
        }),
      }],limits.steps);
      const predicted=plan?.steps[0]?.after;
      const issued={lookups:fit?.lookups??0,models:answers.length,branches:fit?.fit.visited??0,
        novel:!!before && !history.some(t=>t.before.input===input && t.before.ahead===before.ahead),
        predicted,direct:fit?.direct,reason:plan?.status??'no-subject'};
      return {issued,end(after) {
        revision++;
        if(after.level!==board.level || after.levelsCompleted!==board.levelsCompleted ||
           after.state!==board.state) {reset();return {status:'boundary'};}
        const right=locate(after.frame), returned=right.get(role);
        const link=tracking?.link?.(role);
        inspect?.(returned);
        if (!directional) {
          if (!role || !box || !returned) return {status:'outside',...(link?{link}:{})};
          const actual=displacement(box,returned);
          const jump=!link && tracking.discontinuous(history,{outcome:actual});
          return {status:'outside',actual,...(jump?{jump}:{}),...(link?{link}:{})};
        }
        if (tracking) {
          subject=tracking.focus(left,right,role);
          if(subject!==role)history=[];
        } else {
          const moved=[];
          for(const [key,prior] of left) {
            const next=right.get(key);
            if(prior && next && (prior[0]!==next[0] || prior[1]!==next[1]))moved.push(key);
          }
          if(moved.length===1) {
            if(subject!==moved[0])history=[];
            subject=moved[0];
          } else if(moved.length || !returned || !box) reset();
        }
        let jump=false;
        if(subject && left.has(subject) && right.has(subject) && !tracking?.link?.(subject)){
          const start=left.get(subject);
          const sample={scope,role:subject,command:'direction',source:id,revision,
            ...(tracking?.examples?{origin:start.join()}:{}),
            before:context(start,board.frame,input),outcome:displacement(start,right.get(subject))};
          jump=tracking?.discontinuous?.(history,sample);
          measured?.(id,start,right.get(subject));
          history.push(sample);
          history=history.slice(-limits.history);
        }
        if(link)return {link,status:predicted?'unreadable':'abstain'};
        if(!before || !returned) return {status:predicted?'unreadable':'abstain'};
        const actual=displacement(box,returned);
        const status=predicted?reviewStep(plan,0,input,source,id,{x:returned[0],y:returned[1]},false):'abstain';
        return {status,actual,...(jump?{jump}: {})};
      }};
    },
  };
}
