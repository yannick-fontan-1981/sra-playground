import type { DropChoice, LineCell } from './column-alignment-plan.ts';
import { columnChoiceRationale } from './choice-family-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, sentences, site, termList, type Clause } from './reasoning-english.ts';

const at=([row,column]:LineCell)=>site(column+1,row+1);
export function columnClarityChoice(choice:DropChoice,length:number,colors:{player:number;opponent:number},evidence:readonly string[]) {
  const base=columnChoiceRationale(choice,length,evidence);
  const piece=noun('piece',{ink:colors.player});
  const why:Clause[]=[base.clause],expected:Clause[]=[check(action('occupy',{subject:piece,object:at(choice.cell)}))];
  if(choice.reason==='complete'||choice.reason==='block') {
    const ink=choice.reason==='complete'?colors.player:colors.opponent;
    const existing=choice.line.filter(cell=>cell[0]!==choice.cell[0]||cell[1]!==choice.cell[1]);
    why.push(action('occupy',{subject:noun('piece',{ink,plural:true}),object:termList(...existing.map(at))}));
    if(choice.reason==='complete') {
      why.push(action('complete',{subject:noun('drop',{location:at(choice.cell)}),
        object:noun('line',{of:{...count('piece',length),ink}}),tense:'can'}));
      expected.push(check(action('form',{subject:{...count('piece',choice.line.length),ink:colors.player},
        object:noun('line'),location:termList(...choice.line.map(at))})),
      check(action('advance',{subject:noun('counter',{modifier:'official'})})));
    } else {
      why.push(action('occupy',{subject:noun('opponent'),object:noun('cell',{location:at(choice.cell)}),
        tense:'can',destination:{preposition:'during',term:noun('reply',{modifier:'next'})}}));
      why.push(action('block',{subject:noun('piece',{ink:colors.player,location:at(choice.cell)}),
        object:noun('completion',{article:'this'}),tense:'can'}));
      if(choice.otherTacticalCells.length) why.push(action('have',{subject:noun('opponent'),
        object:count('completion',choice.otherTacticalCells.length,undefined,'other'),
        location:termList(...choice.otherTacticalCells.map(at))}));
    }
  }
  if(choice.reason!=='complete') expected.push(action('identify',{object:noun('landing',{
    of:noun('piece',{ink:colors.opponent,of:noun('opponent')})})}));
  return choiceRationale('column_detail.'+choice.reason,sentences(...why),{...choice,lineLength:length,colors},evidence,
    {goal:base.goal,expected:sentences(...expected)});
}
