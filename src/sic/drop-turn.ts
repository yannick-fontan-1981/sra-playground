import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { LineCell } from './column-alignment-plan.ts';
import { action,count,noun,reference,sentences,site,such,termList,type Clause } from './reasoning-english.ts';

const valid=(p:unknown):p is LineCell=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isSafeInteger(n)&&n>=0);
const at=([y,x]:LineCell)=>site(x+1,y+1);
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
export function observedDrop(f:Readonly<Record<string,unknown>>,choice:CapturedChoiceRationale,after:string,won:boolean):Clause|undefined{
  const {player,ink,reply,replyInk,line,frame}=f;
  const {colors,cell,lineLength}=choice.facts as {colors?:{player:number;opponent:number};cell?:LineCell;lineLength?:number};
  if(f.schema!=='sic.drop-turn.v1'||!choice.criterion.startsWith('column_detail.')||!valid(player)||!same(cell,player)
    ||f.beforeRef!==choice.capturedAt.observationRef||f.afterRef!==after||!colors||ink!==colors.player||colors.player===colors.opponent)return;
  const placed=action('reach',{subject:noun('piece',{ink}),object:at(player),tense:'past'});
  if(!won && valid(reply) && replyInk===colors.opponent && !same(player,reply) && !line){
    const response=action('reach',{subject:noun('piece',{ink:replyInk,of:noun('opponent')}),
      object:at(reply),tense:'past'});
    return sentences(placed,response);
  }
  if(!won||reply||choice.criterion!=='column_detail.complete'||!Array.isArray(line)||!line.every(valid)
    ||!lineLength||lineLength<2||line.length<lineLength||!same(line,choice.facts.line)||!line.some(p=>same(p,player))
    ||new Set(line.map(p=>p.join(','))).size!==line.length||typeof frame!=='number'||!Number.isSafeInteger(frame)||frame<0)return;
  const ordered=[...line].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const dy=ordered[1]![0]-ordered[0]![0],dx=ordered[1]![1]-ordered[0]![1];
  if(Math.max(Math.abs(dy),Math.abs(dx))!==1 || !ordered.every(([y,x],i)=>y===ordered[0]![0]+i*dy&&x===ordered[0]![1]+i*dx))return;
  return sentences(placed,action('show',{subject:reference('frame',frame+1),content:action('form',{
    subject:{...count('piece',line.length),ink},object:noun('line',{article:'a',location:termList(...ordered.map(at))})})}),
    action('complete',{subject:such('SIC'),object:reference('level',choice.capturedAt.level),tense:'past'}));
}
