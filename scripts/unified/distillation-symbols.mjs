// Offline rendering only. Derive the forecast and its supporting references
// before consulting the return. Short names stand for exact equality of the
// stored shapes and never appear on the player side.
import assert from 'node:assert/strict';
import {terms} from './term-verdict.mjs';
import {checkExpression} from './expression-verdict.mjs';

const feature={
  identity:'identité',layer:'couche',shapeAmount:'quantité par forme',shapeAngle:'angle de forme',
  palette:'palette',shape:'forme',layerAngle:'angle de couche',hollow:'creux',envelope:'enveloppe',
  layerAmount:'quantité par couche',position:'position','joint-occupancy':'occupation',
  envelopeAngle:'angle d’enveloppe',centre:'centre'
};
const law={
  period:'période',translation:'déplacement',constant:'constance',return:'retour',
  acceleration:'accélération','two-input':'table à deux entrées',reflection:'reflet'
};
const aim={'discover-change':'éprouver','acquire-focus':'viser','install-value':'modifier'};
const plural=(n,s,p)=>n+' '+(n===1?s:p);
const line=fields=>'| '+fields.join(' | ')+' |';
const pair=values=>'('+values.join(', ')+')';
const action=c=>c.d===6?pair(c.p):'A'+c.d;
const label={confirmed:'accord',contradicted:'démenti',unmeasured:'sans mesure'};
function vocabulary(table,key){
  assert(Object.hasOwn(table,key),key);
  return table[key];
}
export function rule(t){
  const property=vocabulary(feature,t.field)+(t.tone==null?'':' '+t.tone);
  const value=t.table?.join('')??t.lag??t.rate;
  return property+' · '+vocabulary(law,t.rule)+(value==null?'':' '+value);
}
export function glossary(){
  const keys=new Map(),pages=[];
  const name=matrix=>{
    if(matrix==null)return '?';
    const shaped=typeof matrix==='object';
    const key=shaped?JSON.stringify(matrix):matrix;
    if(keys.has(key))return keys.get(key);
    const id='f'+(keys.size+1);
    const [size,values]=shaped?['',null]:matrix.split('/');
    const [a,b]=shaped?[matrix.patch.a,matrix.patch.b]:size.split('x').map(Number);
    const cells=shaped?matrix.patch.tokens:values.split(',').map(Number);
    assert.equal(cells.length,a*b);
    const row=j=>cells.slice(j*a,j*a+a).map(v=>v?v.toString(36):'·').join('');
    const sample=Array.from({length:b},(_,j)=>row(j)).join('\n');
    const tones=shaped?' · palette '+matrix.colors.join(', '):'';
    keys.set(key,id);
    pages.push(id+tones,'','```text',sample,'```','');
    return id;
  };
  return {name,pages};
}
export function describeSeries(e,name){
  const {proof:p,review:r}=e;
  const q=checkExpression(e),f=p.forecasts.find(x=>x.shape);
  const before=q.rounds.map(x=>x.from+'→'+x.kept.length+' ('+x.terms.map(rule).join(' + ')+')').join(' puis ');
  const forecast=name(f.shape)+' en '+pair(f.site)+(f.change==='credit'?' et crédit':'');
  const y=r.reads.find(t=>t.relation==='expression');
  const received=y.terminal?'crédit seul':y.actual?name(y.actual)+' en '+pair(y.site)+' · '+y.remaining+' à remplir':'—';
  return [before||'candidat unique',action(q.command),forecast,received,y.terminal?'image absente':vocabulary(label,q.status)];
}

export function describeTerm(e,t,name){
  const {proof:p,review:r}=e;
  assert(t?.proposed&&t.index>0);
  const f=p.forecasts.find(t=>t.change==='move-focus'||t.predictions&&t.width);
  const b=p.project.basis[0];
  const intent=vocabulary(aim,b.theme)+' '+b.focus+' · '+plural(b.unresolved.length,'site restant','sites restants');
  const moves=f.change==='move-focus';
  const word=w=>w.map(name).join(' ');
  const expected=moves?'sélection '+f.from+'→'+f.position+
    (f.alternatives?.length>1?' parmi '+f.alternatives.join(', '):''):
    word(f.before)+' → '+word(f.predictions)+(f.change==='credit'?' et crédit':'');
  const refs=t.refs?.map(x=>(x.inverse?'inverse ':'')+x.at+(x.prior?'*':'')).join(', ');
  const valid=t.revised?'accord revérifié':t.cached?'cache':null;
  const evidence=[refs,valid].filter(Boolean).join(' · ')||'—';
  const rivals=[...new Set(p.decision.rows.filter(x=>x.index!==p.decision.chosen)
    .map(x=>action(p.candidates.find(c=>c.index===x.index).first)))];
  const cmd=action(p.command)+(rivals.length?' · autres '+rivals.join(', '):'');
  const y=r.reads.find(t=>t.relation==='expression');
  const got=y.terminal?'crédit seul':moves?'sélection '+y.position:y.actual?word(y.actual):'—';
  const status=y.terminal?'image absente':y.status==='confirmed'&&f.partial?'changement seulement':vocabulary(label,y.status);
  const updated=y.learned?.added?' · +'+plural(y.learned.added,'lien','liens'):
    y.revision==='traversal-order'?' · ordre révisé':'';
  return [intent,cmd,expected,evidence,got,status+updated];
}
export function symbols(r,levels){
  const sequence=r.events[0].proof.project.constraint==='observed-substitution';
  const {pages,name}=glossary(),out=[];
  const rows=sequence?[]:terms(r,{});
  if(!sequence)assert.equal(rows.length,r.steps.length);
  if(sequence)out.push('Le filtre indique le nombre de candidats avant et après chaque groupe de tests. La commande est le clic sur une proposition. Sa destination prévue est une autre position de l’image. Le nombre qui suit une propriété de couche indique sa couleur. Le nombre après la loi en est le paramètre.','');
  else out.push(
    'Les indices de sélection sont locaux, à partir de zéro. « Restant » compte les sites à changer dans le projet courant. La commande A suivie du numéro est celle du menu. Les autres commandes proposées sont distinguées des autres effets envisagés.','',
    'Un point d’interrogation indique un résultat inconnu. Un changement confirmé sans prévision de sa valeur est une expérience. La colonne des appuis renvoie au geste ayant produit le lien, avec un astérisque pour un niveau précédent. « Inverse » signale que seule l’autre direction avait été observée. « Accord revérifié » désigne le contrôle des relations satisfaites par la cible conservée.','');
  for(const x of levels){
    out.push('## Niveau '+x.level,'');
    if(sequence)out.push('| Geste | Filtre et propriétés | Commande | Prévision | Retour | Verdict | Branches |',
      '|---:|---|---|---|---|---|---:|');
    else{
      const u=rows[x.start-1],a=u.tested.at(-1);
      const proposal=u.kind==='revise-correspondence'?'Ajuster les exemples à la relation visée':'Produire la valeur manquante';
      out.push(proposal+'. Le premier projet utilise '+plural(a.length,'relation','relations')+
        '. Sur '+plural(a.admissible,'affectation admissible','affectations admissibles')+
        ', le modèle en retient '+a.retained+'.','',
        '| Geste | Besoin | Commande | Prévision | Appuis | Retour | Verdict et révision | Branches |',
        '|---:|---|---|---|---|---|---|---:|');
    }
    for(let j=x.start-1;j<x.at;j++){
      const e=r.events[j];
      const parts=sequence?describeSeries(e,name):describeTerm(e,rows[j],name);
      out.push(line([j+1,...parts,e.review.cost.branches]));
    }
    out.push('');
  }
  out.push('## Formes référencées','',
    (sequence?'Matrice avec indices de palette locaux.':'Classes de forme suivant la symétrie retenue. L’orientation normalisée peut différer du dessin initial.')+
    ' Les étiquettes f1, f2… abrègent les matrices pour la lecture et ne sont pas des commandes. Le point représente zéro.','',
    ...pages);
  return out;
}
