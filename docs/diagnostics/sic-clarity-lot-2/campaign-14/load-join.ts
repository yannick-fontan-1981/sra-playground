import joint from './exact-field-reviews.json' with {type:'json'};
import restored from './load-join-reviews.json' with {type:'json'};
import { exactFieldPresentation, type ExactFieldSignatures, type FieldInput } from './resolution-explanation-migration.ts';

// A producer changed on main. Look up the existing certificate first.
// A replacement must validate the entire live clause, choice, evidence,
// substituted field and wording through the normal exact reader.
export function restoredReading(input:FieldInput){
  const {field,choice,gameCode}=input;
  if(input.criteria||!gameCode||!choice?.capturedAt)return;
  const index=choice.capturedAt.sequence;
  const token=(joint as ExactFieldSignatures)[gameCode]?.[field]?.[index];
  if(!token||!Object.hasOwn(restored,token))return;
  const next=(restored as Record<string,string>)[token];
  if(!next||next===token)return;
  const entries:string[]=[];
  entries[index]=next;
  const result=exactFieldPresentation(input,{[gameCode]:{[field]:entries}});
  if(result?.variant==='exact-'+next)return result;
}
