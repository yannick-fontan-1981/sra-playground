import {encode,predict,checkTree} from './induction.mjs';
export const criteria=['point','aligned','remote','side','replacement','joined','positive','similar','split','unopposed',
  'contested','unique','multiple','few','many','extensive','confident','uncertain','clash','change',
  'material','structure','sequence','response','comparison','frequency','large','fewAlternatives'];
export function quality(question){
  const {answer:a,prior,name,past,majority,split}=question;
  const tests=a.program.tests;
  const used=t=>tests.some(atom=>[atom.left,atom.right].some(term=>term&&t(term)));
  const n=a.refs.length;
  return encode({point:name==='pointEffect',aligned:name==='ahead',remote:name==='remote',side:name==='offAxis',
    replacement:name==='replacement',joined:!!a.program.join,positive:a.label,similar:past===a.label,split,
    unopposed:a.other===0,contested:a.dissent>0,unique:a.total===1,multiple:a.ties>1,few:n<8,many:n>=12,
    extensive:n>=20,confident:Math.abs(prior-.5)>.25,uncertain:Math.abs(prior-.5)<.10,
    clash:a.label!==majority,change:past!==majority,
    material:used(t=>['material','passage'].includes(t.field)),
    structure:used(t=>['neighbors','contents','traits'].includes(t.field)),
    sequence:used(t=>t.field==='actions'),response:used(t=>t.field==='events'),
    comparison:tests.some(t=>t.right),frequency:used(t=>['count','size','groups','distinct'].includes(t.op)),
    large:a.program.cost>=18,fewAlternatives:a.total<=3
  },criteria);
}
export function checkJudges(models){
  if(!models||Object.keys(models).length!==2)throw Error('Incomplete contrast');
  for(const k of ['chosen','competing'])checkTree(models[k],criteria);
  return models;
}
export function prefer(models,t){
  if(!t.answer||t.answer.label===(t.prior>.5))return;
  const mask=quality(t),proof=[];
  for(const tree of Object.values(models)){
    const guards=[];
    const p=predict(tree,mask,guards,criteria);
    proof.push({guards,p});
  }
  const least=Math.min(...proof.map(x=>x.p));
  return {mask,proof,least};
}
