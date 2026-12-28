import assert from 'node:assert/strict';
import {read,evidence,digest} from './harness.mjs';
import {ground,register} from '../../src/gsa/factors/relative-keys.mjs';
import {displace,pressure,winning,substrate} from '../../src/gsa/factors/layers.mjs';
import {linksInSight,compareLinks,projectTransfer,checkTransfer} from '../../src/gsa/factors/profile-view.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {encounter,meaning,responseRole} from '../../src/gsa/factors/legend-feedback.mjs';
import {centered,panelAt,changedMaterial,markedCores} from '../../src/gsa/factors/marked-cores.mjs';

const same=(x,y)=>digest(x)===digest(y);
const cells=(a,b)=>a.flatMap((v,i)=>b[i]===v?[]:[[i,v,b[i]]]);
function command(g,[d,x,y]){
  if(d!==6)return d;
  const j=panelAt(g.roles,[x,y]);
  return {d,j};
}
function predict(g,start,action){
  const c=command(g,action),future=displace(g,start,c);
  const contact=encounter(g,start,c,future);
  const active=g.roles[start.turn],s=future??start;
  const role=contact?.response??contact?.expected;
  const other=g.roles[(start.turn+1)%g.roles.length];
  const alt=displace({...g,roles:g.roles.map(r=>r===active?{...r,push:!r.push}:r)},start,c);
  const transfer=projectTransfer(g,start,s,action[0]);
  const support=start.over?.[start.p[start.turn]]!=null&&s.p[start.turn]!==start.p[start.turn]&&transfer?.dest!==start.p[start.turn]?
    {at:start.p[start.turn],who:start.p.findIndex((k,i)=>i!==start.turn&&k===start.p[start.turn])}:undefined;
  const gates=linksInSight(g,start,s);
  return {action,transfer,support,gates,turn:s.turn,ink:g.roles[s.turn].a,cell:s.p[s.turn],legal:!!future,
    contact,role,other:contact&&responseRole(other,meaning(other,contact.visible),s.p[start.turn]!==start.p[start.turn]),
    reverse:(alt??start).p[start.turn],reverseContents:cells(start.v,(alt??start).v),
    changes:cells(start.v,s.v),pressure:pressure(g,s,g.plates),
    layers:s.layer,over:s.over,credit:winning(g,s)};
}
function mark(g,frame,ink,distance=1){
  return centered(g.m,frame,g.k.mark,ink,distance);
}
function scanCard(g,s){
  return {actors:g.roles.map(r=>({actor:r.a,load:r.b,walk:r.walk,walls:r.walls,cue:r.cue})),
    docks:g.docks.map(t=>[t.dock,t.i]),bays:g.bays.map(t=>[t.bay,t.i]),
    at:s.p,under:s.under,layers:s.layer,over:s.over,using:s.turn,plates:g.plates.map(t=>t.i)};
}
// The films were collected separately. Only the scorer gets to read them.
// Rebuild the whole simulation from the public opening and proposals first.
export function profile(){
  let g,s,candidate,films;
  return {
    propose({before,local,role}){
      const q=before.message.plan.inference;
      assert.equal(q.scope,'key');
      if(!local.length){
        g=ground(register(scan(before.frame)));
        s=g.start;
      }
      g.op=q.activation.op;
      g.roles.forEach((r,i)=>r.push=q.rules[i][0][0]>0);
      assert.deepEqual(s.p,q.before);
      const view=scanCard(g,s);
      const at=mark(g,before.frame,g.roles[s.turn].a);
      assert.equal(at,s.p[s.turn]);
      const p=predict(g,s,before.command);
      candidate=displace(g,s,command(g,before.command));
      assert.deepEqual(candidate.p,q.projection);
      assert.equal(p.credit,q.terminal);
      const hand=g.roles[s.turn];
      const from=s.p[s.turn],landing=p.contact?.at;
      const switchBy=before.command[0];
      const kind=p.credit?'G':switchBy===6?'C':switchBy===5?'S':
        p.contact.expected==='load'?(hand.push?'P':'T'):
        s.p.includes(landing)?'R':s.over?.[from]!=null?'D':g.homes[landing]!=null?'H':
        pressure(g,s,g.plates)!==p.pressure?'K':'.';
      assert.equal(role,kind,'gesture '+before.index);
      const alternatives=before.alternatives.filter(f=>[1,2,3,4,5,6].includes(f.command[0]))
        .map(f=>({kind:f.kind,...predict(g,s,f.command)}));
      const proposals=[{id:'joint-obligations',expected:p.credit}];
      if(!p.credit){
        proposals.push({id:'active-core',expected:p.cell});
        if(p.transfer)proposals.push({id:'transfer',expected:true});
        if(p.support?.who>=0)proposals.push({id:'uncover',expected:true});
        if(p.gates.length)proposals.push({id:'response-at-gates',expected:p.gates.map(t=>t.shift)});
        if(p.role)proposals.push({id:'response',expected:p.role});
      }
      for(const [i,f]of alternatives.entries()){
        proposals.push({id:'other-credit/'+i,expected:f.credit});
        if(!f.credit){
          proposals.push({id:'other-core/'+i,expected:f.cell});
          if(f.role)proposals.push({id:'other-response/'+i,expected:f.role});
        }
      }
      return {facts:{view,rule:q.rules,local:q.local,activation:q.activation,previousRevisions:q.revised,
        pressure:pressure(g,s,g.plates),projected:p,alternatives,remaining:q.remaining},proposals};
    },
    observe({before,after,initial,local}){
      if(!films){
        films=read(evidence+'U148d-profile.json.gz');
        assert.equal(digest(films.rows),films.proof);
      }
      const {view,projected:p,alternatives}=initial.facts;
      if(!local.length)assert.deepEqual(view.actors,films.cards[before.level-1]);
      const rows=films.rows.filter(t=>t.i===before.index-1);
      const returns=[{id:'joint-obligations',actual:after.credit}],contacts=[];
      const inspect=(v,image,kind,i)=>{
        const r=rows.find(t=>t.kind===kind&&t.d===v.action[0]);
        const found=markedCores(g.m,image,g.k.mark,g.roles.map(t=>t.a));
        const at=found.length===1?found[0].i:mark(g,image,v.ink);
        const ring=mark(g,image,v.ink,g.m.stride>>1);
        returns.push({id:i==null?'active-core':'other-core/'+i,actual:at});
        if(v.role)returns.push({id:i==null?'response':'other-response/'+i,actual:r?.observed});
        if(r){
          assert.equal(r.d,v.action[0]);
          if(kind==='observed')assert.equal(r.film,after.film);
          assert.equal(r.active,g.roles[s.turn].a);
          assert.equal(r.start,s.p[s.turn]);
          assert.equal(r.visible,v.contact.visible);
          assert.equal(r.predicted,v.cell);
          assert.equal(r.cascade,v.role);
        }
        contacts.push({kind,at,ring,ink:v.ink,signal:r?.observed,sample:r?.sample,film:r?.film,
          reverse:v.reverse,rotate:v.other});
        return at;
      };
      let correction,trace,links;
      for(const [i,f]of alternatives.entries()){
        const result=after.alternatives.find(t=>t.kind===f.kind&&same(f.action,t.command));
        assert(result);
        returns.push({id:'other-credit/'+i,actual:result.credit});
        if(!result.credit&&!f.credit)inspect(f,result.frame,f.kind,i);
      }
      if(!after.credit){
        const at=inspect(p,after.frame,'observed');
        const receipt=after.source.receipt.inference;
        const changes=(i,ink)=>changedMaterial(g.m,before.frame,after.frame,i,ink);
        if(p.transfer){
          trace=checkTransfer(g.m,before.frame,after.frame,p.transfer);
          returns.push({id:'transfer',actual:trace.matched});
        }
        if(p.support?.who>=0){
          const {at,who}=p.support;
          returns.push({id:'uncover',actual:changes(at,g.roles[who].a).gained>0});
        }
        if(p.gates.length){
          links=compareLinks(g.m,before.frame,after.frame,p.gates);
          returns.push({id:'response-at-gates',actual:links.map(x=>x.shift)});
        }
        if(at===p.cell){
          assert.equal(receipt.ok,true);
          s=candidate;
        }else{
          assert.equal(at,s.p[s.turn]);
          assert.equal(receipt.ok,false);
          const i=p.contact.at;
          assert.notEqual(g.homes[i],undefined);
          const v=substrate(g,s,i,s.turn);
          assert.deepEqual(receipt.revealed,[i]);
          assert.equal(receipt.substrate,v);
          correction={at:i,actor:s.turn,refuted:s.v[i],hypothesis:v,category:contacts.at(-1).signal};
          s={...s,v:s.v.slice()};s.v[i]=v;
        }
      }
      return {returns,contacts,trace,links,correction,induced:after.source.receipt.inference.induced};
    }
  };
}
