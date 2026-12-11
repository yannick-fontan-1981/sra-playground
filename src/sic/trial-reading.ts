// Separate two decisions that share a candidate. The earlier comparison
// explains its place in the sequence, never its rank in the current pair.
import {at,ensure,ink,key,natural,prose,units,point,type Point} from './intent-language.ts';
import type {Sample,Reading} from './return-evidence.ts';

type Row=Sample & {sequence:number;publicAfter:{level:number};officialCompletion?:boolean};
type Before=Pick<Row,'choice'|'command'|'palette'|'publicBefore'|'sequence'>;
type Shape={command:{action_ref:string;data:{x:number;y:number}};shape:{color:number;area:number};
  box:[number,number,number,number];marker:boolean;repeated:boolean};
type Trial={depth:number;target:Shape;peer:Shape;previousChange:{action:string;evidence:string};
  comparison:{criterion:string;probe:string;alternative:string;witnessedReturns:number;alternativeReturns:number;
    nearestAlternatives:{action:string;returns:number;deferred:boolean}[]}};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
function locate(p:Shape,command:string,x:Before):Point{
  const {x:u,y:v}=p.command.data, [l,t,r,b]=p.box;
  ensure(p.command.action_ref==='ACTION6'&&command===p.command.action_ref+':'+u+','+v);
  point([l,t]);point([r,b]);point([u,v]);
  ensure(!p.marker&&!p.repeated&&natural(p.shape.area)>0&&p.shape.area<=(r-l+1)*(b-t+1));
  ensure(l<=u&&u<=r&&t<=v&&v<=b&&x.publicBefore.frame[b]?.[r]!==undefined);
  ensure(x.publicBefore.frame[v]?.[u]===p.shape.color);
  return [u,v];
}
export function trialCheck(shape:string){
  return prose('watch the '+shape+' and the surrounding shapes during the click',
    'compare what remains after the animation and check whether the available commands change');
}
function compare(x:Before,prev:Row){
  const {target:a,peer:b,comparison:c,previousChange:last,depth}=x.choice.facts as unknown as Trial;
  const earlier=prev.choice.facts as unknown as Trial;
  const larger=x.choice.criterion==='input.encounter_order.larger_shape';
  ensure(larger||x.choice.criterion==='input.encounter_order.input_order');
  ensure(depth===0&&c.criterion==='encounter_order'&&c.probe===key(x.command)&&c.probe!==c.alternative);
  ensure(last.action===key(prev.command)&&x.choice.evidence.includes(last.evidence)&&!!last.evidence);
  ensure(earlier.comparison.probe===last.action&&last.action!==c.probe&&last.action!==c.alternative);
  ensure(c.witnessedReturns===0&&c.alternativeReturns===0&&earlier.comparison.alternativeReturns===0);
  ensure(c.nearestAlternatives[0]?.action===c.alternative&&c.nearestAlternatives[0].returns===0&&!c.nearestAlternatives[0].deferred);
  ensure(c.nearestAlternatives.filter(p=>p.action===c.alternative).length===1);
  const p=locate(a,c.probe,x),q=locate(b,c.alternative,x);
  const size=a.shape.area,other=b.shape.area;
  ensure(larger?size>other:size===other);
  const first=ink(a.shape.color,x.palette)+' shape at '+at(p);
  const rival=a.shape.color===b.shape.color&&p[1]===q[1]?'the one in column '+(q[0]+1):
    'the '+ink(b.shape.color,x.palette)+' shape at '+at(q);
  const carries=earlier.comparison.alternative===c.probe;
  if(carries){
    locate(earlier.peer,c.probe,prev);
    ensure(same(earlier.peer.shape,a.shape)&&same(earlier.peer.box,a.box));
  }else ensure(![c.probe,c.alternative].includes(earlier.comparison.alternative));
  const intro=carries?'the previous test left the '+first+' untried':
    'consider the '+first+' in a new pair of untested shapes';
  const rank=larger?'test it before '+rival+' because it is larger ('+size+' pixels versus '+other+')':
    'it ties with '+rival+' at '+units(size,'pixel')+' each, so test order puts it first';
  return {reason:prose(intro,rank),expectation:trialCheck(first)};
}
function observe(x:Row){
  const a=x.publicBefore,b=x.publicAfter;
  ensure(!x.officialCompletion&&a.level===b.level&&a.frame.length===b.frame.length&&same(a.availableActionIds,b.availableActionIds));
  const {target:p}=x.choice.facts as unknown as Trial;
  const [l,t,r,d]=p.box,[u,v]=locate(p,key(x.command),x);
  ensure(b.frame[v]?.[u]===p.shape.color&&same(b.frames.at(-1),b.frame));
  let inside=0,outside=0;
  const dyes=new Map<string,number>();
  for(const [y,row] of a.frame.entries()){
    ensure(row.length===b.frame[y]?.length);
    for(const [i,color] of row.entries())if(color!==b.frame[y]![i]){
      if(i>=l&&i<=r&&y>=t&&y<=d){
        const change=ink(color,x.palette)+' to '+ink(b.frame[y]![i]!,x.palette);
        dyes.set(change,(dyes.get(change)??0)+1);inside++;
      }else outside++;
    }
  }
  ensure(inside>1&&outside>1&&dyes.size<=2);
  const detail=[...dyes].map(([change,count])=>count+' from '+change).join(' and ');
  return prose('the pixel at '+at([u,v])+' ended as it began, '+ink(p.shape.color,x.palette),
    inside+' pixels changed inside the box around the shape ('+detail+') and '+outside+' outside',
    'the same '+units(a.availableActionIds.length,'command')+' remained available');
}
export function createTrialReading(){
  let last:Row|undefined;
  return (x:Row):Reading=>{
    const prev=last;last=x.choice?.evidence?.length&&x.publicAfter.frames.length&&same(x.publicAfter.frame,x.publicAfter.frames.at(-1))?x:undefined;
    if(!prev||!x.choice?.evidence?.length||prev.sequence+1!==x.sequence||prev.publicBefore.level!==x.publicBefore.level||
      prev.publicAfter.level!==x.publicBefore.level||!same(prev.publicAfter.frame,x.publicBefore.frame)||
      !same(prev.publicAfter.availableActionIds,x.publicBefore.availableActionIds)||same(prev.publicBefore.frame,x.publicBefore.frame))return {};
    const {choice,command,sequence,palette,publicBefore}=x;
    let decision:Reading={};
    try{
      decision=compare({choice,command,sequence,palette,publicBefore},prev);
      return {...decision,result:observe(x)};
    }catch(e){if(e instanceof RangeError||e instanceof TypeError)return decision;throw e;}
  };
}
