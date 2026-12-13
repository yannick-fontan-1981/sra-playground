// Test only. Extract effect witnesses independently from the archived commands.
// No simulator state or configuration is imported by the solver.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const [file,out]=process.argv.slice(2);
const data=gunzipSync(readFileSync(file)).toString().trim().split('\n').map(JSON.parse);
const pos=p=>p.x+','+p.y;
const holder=(s,c)=>s.heroes.some(h=>pos(h.at)===c)?'actor':s.stones.some(x=>pos(x)===c)?'load':s.mirrors.some(x=>pos(x.at)===c)?'mirror':'empty';
const sites=[],records=[];
// Separate recovery records in F, after the indicated executed ticket.
// Corresponding audit event archives 16332300326 and 16332686135.
const resets=new Set(['SS08-379','SS09-398','SS09-648']);
for(const jeu of ['SS06','SS07','SS08','SS09']){
 const dir='../../../../experiments/sinking-star-'+jeu.toLowerCase()+'/src/';
 const api=await import(dir+'core.ts'),levels=(await import(dir+'levels.ts'))[jeu+'_LEVELS'];
 for(const [j,level] of levels.entries()){
  const niveau=j+1;
  const tickets=data.filter(t=>t.jeu===jeu&&t.niveau===niveau);
  const w=api.compileLevel(level);
  const closed=new Map(),live=new Map();
  let s=api.initialState(w),recoveries=0;
  const unique=g=>{const c=w.circuits.find(c=>c.id===g.circuit);return c?.buttons.length===1?pos(c.buttons[0]):null};
  const rows=[];
  for(const t of tickets){
   if(resets.has(jeu+'-'+(t.geste-1))){s=api.initialState(w);closed.clear();live.clear();recoveries++}
   assert.ok(!s.dead&&!s.complete);
   const {state:a,phases}=api.stepDetailed(w,s,t.commande.id,t.commande.data);
   const add=(relation,premise,c,g,ok,first)=>rows.push({jeu,niveau,geste:t.geste,relation,premise,control:c,target:pos(g.at),ok,first,preuve:t.preuve});
   for(const [i,g] of w.gates.entries()){
    const c=unique(g);
    if(!c)continue;
    const old=holder(s,c),now=holder(a,c);
    const was=api.gateClosed(w,s,i),is=api.gateClosed(w,a,i);
    if(old==='empty'||now==='empty'){
      if(!was&&is&&old!=='empty'&&now==='empty')closed.set(i,t.geste);
      if(was&&closed.has(i)&&old==='empty'&&now!=='empty'&&g.closedWhen==='released')
        add('restore_control',now,c,g,!is,closed.get(i));
      if(!is)closed.delete(i);
    }
    if(!was&&['actor','load'].includes(old)&&['actor','load'].includes(now)&&old!==now&&g.closedWhen==='released')
      add('replace_holder',old+'->'+now,c,g,!is,t.geste);
    if(g.closedWhen==='pressed'&&old==='empty'&&now!=='empty')
      add('inverse_polarity',now,c,g,is,t.geste);
   }
   for(const [i,p] of (w.platforms??[]).entries()){
    const c=unique(p);
    if(!c||p.activeWhen!=='pressed')continue;
    if(holder(a,c)==='empty'){live.delete(i);continue}
    if(holder(s,c)==='empty'){
      const pulse=phases.some(p=>p.kind==='piston'&&p.moves.some(m=>pos(m.to)===c));
      live.set(i,{pulse,first:t.geste});
    }
    if(!live.has(i)||holder(s,c)==='empty')continue;
    if(a.heroes.some(h=>pos(h.at)===pos(p.at))&&!s.heroes.some(h=>pos(h.at)===pos(p.at))){
      const {pulse,first}=live.get(i);
      add(pulse?'impulse_holds_crossing':'held_crossing_without_impulse',holder(a,c),c,p,api.platformActive(w,a,i),first);
    }
   }
   s=a;
  }
  records.push({jeu,niveau,complete:s.complete,recoveries,gestes:tickets.length});
  assert.ok(s.complete,jeu+niveau);sites.push(...rows);
 }
}
console.log('complete',records.filter(r=>r.complete).length,'excluded',records.filter(r=>!r.complete));
for(const relation of new Set(sites.map(s=>s.relation))){
 const samples=sites.filter(x=>x.relation===relation);
 console.log(relation,samples.length,'failed',samples.filter(x=>!x.ok).length,[...new Set(samples.map(t=>t.jeu+' L'+t.niveau))]);
}
writeFileSync(out,JSON.stringify({records,sites},null,2)+'\n');
