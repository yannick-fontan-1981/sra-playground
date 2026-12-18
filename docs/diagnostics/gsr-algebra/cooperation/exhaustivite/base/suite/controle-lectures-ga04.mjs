import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {situations,interpret} from './lectures-ga04.mjs'
import {transfer} from './modalites-ga04.mjs'
import {alternatives} from './alternatives-ga04.mjs'
const stats={phrases:0,readings:0,grids:0,goals:0,comparisons:0}
const sort=rows=>rows.map(r=>JSON.stringify(r)).sort()
function same(got,want){assert.deepEqual(sort(got),sort(want))}
const bits=['a','b','c']
const scene={worlds:range(8).map(String),features:bits,closed:true,
  facts:range(8).flatMap(i=>bits.flatMap((f,j)=>i&(1<<j)?[[String(i),f]]:[]))}
const domain=situations(scene)
const lexical=(token,f,lang='fr')=>({tokens:[token],lexicon:[[token,lang,'S',f,0]],rules:[],start:'S'})

// Juge indépendant par énumération récursive de tous les arbres d'intervalles.
const ops=['and','or','concord','negate','contrast']
function trees(xs,op){
  if(xs.length===1)return [xs[0]]
  const values=[]
  for(let i=1;i<xs.length;i++)for(const [a,b] of trees(xs.slice(0,i),op))
    for(const [c,d] of trees(xs.slice(i),op)){
      const u=a!==b,v=c!==d
      values.push(op==='concord'?[a&&c,b||d]:[op==='negate'?u&&!v:op==='or'?u||v:u&&v,false])
    }
  return values
}
for(const op of ops)for(const marks of range(8)){
  const tokens=['a','b','c','b']
  const text={tokens,start:'S',rules:[['S','S','S',op]],
    lexicon:bits.map((x,i)=>[x,'test','S',x,(marks>>i)&1])}
  const p=interpret(text,domain),want=[]
  for(const x of range(8)){
    const xs=tokens.map(t=>[!!(x&(1<<bits.indexOf(t))),!!(marks&(1<<bits.indexOf(t)))])
    const possible=new Set(trees(xs,op).map(([a,b])=>Number(a!==b)))
    for(const b of possible)want.push([String(x),0,b])
    assert.equal(p('Disputed').some(([w])=>w===String(x)),possible.size>1)
  }
  same(p('Reading'),want)
  stats.phrases++
  stats.readings+=want.length
}
const es={start:'S',lexicon:[['no','es','N',null,1],['vino','es','V','a',0],['nadie','es','P',null,1]],
  rules:[['S','N','VP','concord'],['VP','V','P','concord'],['S','P','V','concord']]}
for(const tokens of [['no','vino','nadie'],['nadie','vino']])
  same(interpret({...es,tokens},domain)('Possible'),['0','2','4','6'].map(x=>[x,0]))
const mix={tokens:['le','voyant','reste',['on','device'],'mas','a','porta','fecha'],start:'S',
  lexicon:[['le','fr','L'],['voyant','fr','V'],['reste','fr','R'],['on','fr','O','c'],
    ['on','device','O','a'],['mas','pt','M'],['a','pt','A'],['porta','pt','P'],['fecha','pt','F','b']]
    .map(([w,l,h,f=null])=>[w,l,h,f,0]),
  rules:[['LV','L','V'],['RO','R','O'],['FR','LV','RO'],['AP','A','P'],['PT','AP','F'],
    ['BUT','M','PT']].map(r=>[...r,'and']).concat([['S','FR','BUT','contrast']])}
const mixed=interpret(mix,domain)
same(mixed('Possible'),[['3',0],['7',0]])
assert(mixed('Contrast').some(([,i,m,j,x,,b,c])=>i===0&&m===4&&j===8&&x==='1'&&b===1&&c===0))
const ambiguous=interpret({...mix,tokens:mix.tokens.map(t=>Array.isArray(t)?t[0]:t)},domain)
same(ambiguous('Disputed'),[['3',0],['6',0]])
same(ambiguous('RobustGoal'),[['S','7',0]])
assert(interpret({...mix,tokens:['inconnu']},domain)('Unparsed').length)
assert.throws(()=>interpret(mix,{...domain,closed:false}),/clos/)

// Les deux négations portent ici sur deux constituants emboîtés.
const double={tokens:['non','non','venu'],start:'S',
  lexicon:[['non','fr','N',null,0],['venu','fr','V','a',0]],
  rules:[['S','N','VP','negate'],['VP','N','V','negate']]}
same(interpret(double,domain)('Possible'),['1','3','5','7'].map(x=>[x,0]))
const text={tokens:['relie','rouge','à','bleu','voisin'],start:'connect',
  lexicon:[['relie','V',null],['rouge','Source','from:red'],['à','To',null],
    ['bleu','Target','to:blue'],['voisin','Condition','side']].map(([w,c,f])=>[w,'fr',c,f,0]),
  rules:[['A','V','Source'],['B','To','Target'],['C','B','Condition'],['connect','A','C']].map(r=>[...r,'and'])}
const labels=['nw','ne','sw','se'],map=labels.map((x,i)=>[i,x])
const links=[[0,1],[0,2],[1,3],[2,3],[0,3],[1,2]].map(([i,j],k)=>[labels[i],labels[j],k<4?'side':'corner'])
function example(mask){
  const palette=[[0,'red'],[1,'blue']],bits=range(4).map(i=>(mask>>i)&1)
  return {rows:[bits.slice(0,2),bits.slice(2)],palette,map,links,text,closed:true,
    nodes:labels.map((x,i)=>[x,palette[bits[i]][1]])}
}
for(const mask of range(16)){
  const spec=example(mask)
  const out=transfer(spec),want=[]
  for(const i of range(4))for(const j of range(4)){
    const distance=Math.abs((i>>1)-(j>>1))+Math.abs(i%2-j%2)
    if(distance===1&&!(mask&(1<<i))&&(mask&(1<<j)))want.push(['connect',i,j])
  }
  same(out.grid('Goal'),want)
  same(out.symbols('Goal'),want.map(([h,i,j])=>[h,labels[i],labels[j]]))
  assert(out.proof('Equivalent').length)
  assert.equal(!!out.proof('Transfer').length,!!want.length)
  assert.equal(!!out.grid('Impossible').length,!want.length)
  stats.goals+=want.length
  stats.grids++
}
const lost=transfer({...example(2),links:links.slice(1)})
same(lost.proof('Absent'),[['connect','nw','ne']])
assert(!lost.proof('Transfer').length)
const extra=transfer({...example(8),links:[...links,['nw','se','side']]})
same(extra.proof('Extra'),[['connect','nw','se']])
assert.throws(()=>transfer({...example(0),map:map.slice(1)}),/bijectif/)

// Comparaison directe des extensions dans les 64 paires de sous-ensembles.
const simple={worlds:['x','y','z'],features:['u','v'],closed:true}
for(const a of range(8))for(const b of range(8)){
  const facts=simple.worlds.flatMap((x,i)=>[a,b].flatMap((m,j)=>m&(1<<i)?[[x,simple.features[j]]]:[]))
  const {proof}=alternatives({scene:{...simple,facts},source:lexical('U','u'),
    translations:[{id:'V',text:lexical('V','v')}],dimensions:[],labels:[]})
  assert.equal(!!proof('Entails').length,(a&b)===a)
  assert.equal(!!proof('Reverse').length,(a&b)===b)
  assert.equal(!!proof('Equivalent').length,a===b)
  assert.equal(!!proof('Candidate').length,!!(a&b))
  stats.comparisons++
}

const family={worlds:['older','younger','other'],features:['elder','sister'],
  facts:[['older','elder'],['older','sister'],['younger','sister']],closed:true}
const elder={tokens:['ma','sœur','aînée'],start:'S',lexicon:[['ma','fr','M',null,0],
  ['sœur','fr','N','sister',0],['aînée','fr','A','elder',0]],rules:[['S','M','NA','and'],['NA','N','A','and']]}
const kin=alternatives({scene:family,source:elder,translations:[{id:'en',text:lexical('sister','sister','en')}],
  dimensions:['age'],labels:family.worlds.map(x=>[x,'age',x])}).proof
same(kin('Entails'),[['en']])
same(kin('Loss'),[['en','age','younger']])
assert(!kin('Reverse').length)
const pronouns={scene:{worlds:['in','out'],features:['in','out'],facts:[['in','in'],['out','out']],closed:true},
  source:lexical('nous',null),translations:[{id:'inclusive',text:lexical('kita','in','id')},
    {id:'exclusive',text:lexical('kami','out','id')}],
  dimensions:['addressee'],labels:[['in','addressee','yes'],['out','addressee','no']]}
const both=alternatives(pronouns).proof
same(both('Candidate'),[['inclusive'],['exclusive']])
same(both('Ask'),[['addressee']])
same(both('Clarify'),[['inclusive','exclusive','addressee'],['exclusive','inclusive','addressee']])
const unrelated=alternatives({...pronouns,labels:[['in','addressee','?'],['out','addressee','?']]})
same(unrelated.proof('Clarify'),[])
const unknown=alternatives({...pronouns,translations:[{id:'bad',text:{...lexical('kita','in'),tokens:['?']}}]})
same(unknown.proof('Unparsed'),[['bad']])
same(unknown.proof('Entails'),[])
same(unknown.proof('Covered'),[])
assert(both('Covered').length)
same(alternatives({...pronouns,translations:pronouns.translations.slice(1)}).proof('Uncovered'),[['in']])
assert.throws(()=>alternatives({...pronouns,labels:[]}),/incomplète/)
const doors={scene:{worlds:['left','right','none'],features:['open'],facts:[['left','open'],['right','open']],closed:true},
  source:lexical('ouverte','open'),dimensions:['whether','which'],
  labels:['left','right','none'].flatMap(x=>[[x,'whether',x==='none'?'no':'yes'],[x,'which',x]])}
const answer=alternatives(doors).proof
same(answer('Resolved'),[['whether','yes']])
same(answer('Alternative'),[['whether','yes'],['which','left'],['which','right']])
assert(alternatives({...doors,scene:{...doors.scene,facts:[]}}).proof('Contradiction').length)
const focus={scene:{worlds:['p','q','r','s'],features:[],facts:[],closed:true},source:lexical('acte',null),
  dimensions:['recipient','action'],labels:['p','q','r','s'].flatMap((x,i)=>
    [[x,'recipient',i%2?'Jean':'Paul'],[x,'action',i<2?'send':'read']])}
for(const axis of ['recipient','action',undefined]){
  const result=alternatives({...focus,only:{anchor:'p',axis}}).proof
  const want=axis==='recipient'?[['q',axis,'Jean']]:axis==='action'?[['r',axis,'read']]:[]
  same(result('Excluded'),want)
  assert.equal(!!result('NeedFocus').length,!axis)
}
const fail=alternatives({...doors,only:{anchor:'none',axis:'which'}})
same(fail.proof('BadAnchor'),[['none']])
same(fail.proof('Excluded'),[])
// Un même ordre sur une structure non carrée avec dépendance transitive.
const connected={...text,lexicon:text.lexicon.map(([w,l,c,f,d])=>
  [w,l,c,f==='side'?'connected':f==='to:blue'?'to:red':f,d])}
const line=transfer({rows:[[0,0,0]],text:connected,palette:[[0,'red']],closed:true,
  nodes:['x','y','z'].map(i=>[i,'red']),links:[['x','y','side'],['y','z','side']],map:[[0,'z'],[1,'y'],[2,'x']]})
assert(line.proof('Transfer').length)
assert(line.proof('Witness').some(([,a,b,x,y])=>a===0&&b===2&&x==='z'&&y==='x'))
console.log(JSON.stringify(stats))
