import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {acts} from './actes-ga04.mjs'

const stats={scales:0,votes:0,episodes:0,relays:0}
const base={ticks:range(10),asOf:9,scope:'talk',closed:true,parties:['A','B'],
  versions:[{id:'v',parents:[]},{id:'main',parents:['v']},{id:'side',parents:['v']}],head:'main',
  episodes:[['trip','A','come'],['other','B','come']],
  markers:[['fr','selon','reported'],['en','seen','direct'],['en','told','reported']]}
const act=(id,revision,kind,...args)=>({id,revision,kind,args,scope:'talk',version:'main'})
const has=(rows,...xs)=>rows.some(r=>r.length===xs.length&&xs.every((x,i)=>r[i]===x))
const scale={quantifiers:{population:['x','y','z'],formulas:[
  ['some',['lt','0','hit']],['all',['eq','miss','0']],['none',['eq','hit','0']]]},
  scale:[['some','all'],['some','none'],['all','some']]}
const initial=[act('s',1,'Assert','passed','some'),act('t',1,'Assert','other','some')]
for(const asOf of [0,1,2,3])for(const f of [act('x',2,'Perhaps','s','all'),
  act('x',2,'Assert','passed','all'),act('x',2,'Perhaps','s','none'),
  {...act('x',2,'Perhaps','s','all'),version:'side'}]){
  const p=acts({...base,...scale,asOf,events:[...initial,f]})
  const cancelled=asOf>=2&&f.version==='main'&&f.args[1]==='all'
  assert.equal(has(p('Assertion'),'s','passed','some'),asOf>=1)
  assert.equal(has(p('Implicature'),'s','all'),asOf>=1&&!cancelled)
  assert.equal(has(p('Implicature'),'t','all'),asOf>=1)
  assert.equal(!!p('Cancelled').length,cancelled)
  assert(!p('Implicature').some(([,q])=>q!=='all'))
  stats.scales++
}
// Un juge impératif met à jour les consentements après chaque événement.
const proposal=act('meeting',1,'Propose','time','15h','A')
const options=['Accept','Withdraw','Cite','Question']
for(const a of options)for(const b of options)for(const c of options){
  const events=[proposal,act('a',2,a,'meeting','A'),act('b',3,b,'meeting','B'),act('c',4,c,'meeting','A')]
  const accepted=new Set()
  for(const e of events){
    if(e.kind==='Accept')accepted.add(e.args[1])
    if(e.kind==='Withdraw')accepted.delete(e.args[1])
    const p=acts({...base,events,asOf:e.revision})
    assert.equal(has(p('Common'),'meeting','time','15h'),accepted.size===2)
    assert.deepEqual(new Set(p('Consent').map(r=>r[1])),accepted)
    stats.votes++
  }
}
const agreed=[proposal,act('a',2,'Accept','meeting','A'),act('b',3,'Accept','meeting','B')]
const later=act('new',4,'Propose','time','16h','B')
for(const f of [{...later,version:'side'},{...later,scope:'private'},later]){
  const p=acts({...base,events:[...agreed,f]})
  assert.equal(!!p('Common').length,f!==later)
}
assert(!acts({...base,events:[...agreed,act('w',3,'Withdraw','meeting','B')]} )('Common').length)
assert(!acts({...base,events:[...agreed,{...later,revision:1}]})('Common').length)
assert.throws(()=>acts({...base,closed:false,events:[]}),/incomplet/)

const promises=[act('p',1,'Promise','A','B','come'),act('q',1,'May','A','B','come'),act('r',1,'Order','A','B','come')]
for(const a of ['Begin','Progress','Finish','Abort'])for(const b of ['Begin','Progress','Finish','Abort']){
  const events=[...promises,act('a',2,a,'trip'),act('b',3,b,'trip'),act('c',4,'Finish','other')]
  for(const asOf of [1,2,3,4]){
    const p=acts({...base,events,asOf})
    assert.deepEqual(p('Commit'),[['p','A','B','come']])
    assert.deepEqual(p('Potential'),[['q','A','B','come']])
    assert.deepEqual(p('Directive'),[['r','A','B','come']])
    assert(has(p('Actor'),'r','B','come'))
    assert.equal(has(p('Started'),'trip'),asOf>=2)
    const invalid=asOf>=3&&(['Abort','Finish'].includes(a)||b==='Begin')
    assert.equal(has(p('Conflict'),'trip'),invalid)
    const phase=asOf<2?null:asOf===2?a:b
    assert.equal(has(p('Completed'),'trip'),!invalid&&phase==='Finish')
    assert.equal(has(p('Stopped'),'trip'),!invalid&&phase==='Abort')
    assert.equal(has(p('Open'),'trip'),!invalid&&['Begin','Progress'].includes(phase))
    assert.equal(has(p('Fulfilled'),'p','trip'),!invalid&&phase==='Finish')
    assert.equal(has(p('Achieved'),'r','other'),asOf===4)
    assert(!p('Fulfilled').some(([id])=>id!=='p'))
    stats.episodes++
  }
}
assert(!acts({...base,events:[...promises,act('a',0,'Finish','trip')]})('Fulfilled').length)

// Suivi indépendant d'une chaîne à trois relais, traductions ou tentatives
// d'attribution. Après le premier défaut, jamais de nouvelle racine.
for(const source of ['direct','reported'])for(const code of range(64)){
  const events=[act('0',0,'Source','arrived','Léa',source)]
  let mode=source,valid=true
  const expected=[]
  for(let i=1;i<=3;i++){
    const choice=(code>>(2*i-2))&3
    const kind=choice%2?'Relay':'Translate'
    const marker=choice<2?'seen':'told'
    events.push(act(String(i),i,kind,String(i-1),'arrived','Léa','en',marker))
    if(kind==='Relay')mode='reported'
    const proper=mode==='direct'?'seen':'told'
    expected.push({i,proper,supported:valid,mode,ok:valid&&marker===proper})
    valid=valid&&marker===proper
  }
  const p=acts({...base,events})
  for(const {i,proper,supported,mode,ok} of expected){
    const id=String(i)
    assert.equal(has(p('Render'),id,'0','arrived','Léa','en',proper),supported)
    assert.equal(has(p('Trace'),id,'0','arrived','Léa',mode),ok)
    assert.equal(has(p('Unfaithful'),id),supported&&!ok)
    assert.equal(has(p('MissingOrigin'),id),!supported)
  }
  assert.deepEqual(new Set(p('Origin').map(([,r])=>r)),new Set(['0']))
  stats.relays++
}
const src=act('s',1,'Source','arrived','Léa','reported')
for(const [content,person] of [['arrived','Paul'],['absent','Léa']]){
  const f=act('t',2,'Translate','s',content,person,'fr','selon')
  assert(has(acts({...base,events:[src,f]})('Unfaithful'),'t'))
}
const relay=act('r',2,'Relay','s','arrived','Léa','fr','selon')
for(const origin of [{...src,version:'side'},{...src,revision:3},{...src,scope:'private'}])
  assert(has(acts({...base,events:[origin,relay]})('MissingOrigin'),'r'))
assert.throws(()=>acts({...base,events:[src,src]}),/événement/)
const gap=acts({...base,events:[src,relay],markers:[]})
assert(has(gap('MarkerGap'),'r')&&!gap('Unfaithful').length&&!has(gap('Known'),'r'))
console.log(JSON.stringify(stats))
