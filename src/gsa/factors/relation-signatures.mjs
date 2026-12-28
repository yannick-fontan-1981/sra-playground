// Signatures are independent of the interpreter and the sensory stack.
// Importing this vocabulary must never import a game or a pilot.
export const ports=['pose','command','signal','goal','order','occupancy','group','evidence','effect',
  'role','mode','access','phase','progress','offer','threat','resource','attribute','support','cost','plan'];
export const setOutputs=['reach','order','retention','intersection','product','difference','chain','collection',
  'shield','selection','closure'];
export function convention(formula){
  let input='set',output='set';
  if(setOutputs.includes(formula))return {input,output};
  if(['balance','projection','phase'].includes(formula))input=output='quantity';
  if(['occupancy','exchange','update','visible'].includes(formula))input=output='tuple';
  if(['partition','path','cover','count'].includes(formula)){
    input={partition:'tuple',path:'tuple',count:'bag',cover:'bag'}[formula];
    output=formula==='partition'?'partition':'quantity';
  }
  if(input==='set')throw Error('Unknown formula');
  return {input,output};
}
