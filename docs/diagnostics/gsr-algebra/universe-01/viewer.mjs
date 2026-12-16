import { controls, laws, maze, move } from './universe.mjs';
import { verifiedTrial } from '../../../../src/sic/algebra/discovery.ts';
import { reviewStep } from '../../../../src/sic/algebra/transitions.ts';

const el=id=>document.getElementById(id);
const workerURL=URL.createObjectURL(new Blob([SOLVER],{type:'text/javascript'}));
const arrows={'0,-1':'↑','1,0':'→','0,1':'↓','-1,0':'←'};
const arrow=p=>arrows[p.join()];
const step=e=>[e.to[0]-e.from[0],e.to[1]-e.from[1]];
const labels={teinte:['ambre','azur'],forme:['losange','hexagone'],signe:['barre','point'],halo:['sans halo','halo']};
const describe=features=>Object.entries(features).map(([k,v])=>labels[k][v]).join(' · ');
function gem({teinte,forme,signe,halo},size='crystal'){
  const fill=teinte?'#5cd2eb':'#ffb967';
  const points=forme?'50,12 82,30 82,70 50,88 18,70 18,30':'50,8 83,50 50,92 17,50';
  return `<svg class="${size}" viewBox="0 0 100 100" aria-hidden="true">
    ${halo?'<circle cx="50" cy="50" r="47" fill="none" stroke="#9ce5cb" stroke-width="1.8"/>':''}
    <polygon points="${points}" fill="${fill}"/>
    <path d="${forme?'M50 12 L82 30 L50 88 Z':'M50 8 L83 50 L50 92 Z'}" fill="#082e42" opacity=".18"/>
    <path d="${forme?'M50 12 L18 30 L50 36 L82 30 Z':'M50 8 L17 50 L50 36 L83 50 Z'}" fill="#fff" opacity=".35"/>
    ${signe?'<circle cx="50" cy="50" r="9" fill="#102d3b"/>':'<rect x="36" y="47" width="28" height="6" rx="3" fill="#102d3b"/>'}
  </svg>`;
}
const tag=s=>`<div class="kicker">${s}</div>`;
const line=(s,v,c='')=>`<div class="row ${c}"><span>${s}</span><strong>${v}</strong></div>`;
const title=(k,h)=>tag(k)+'<h2>'+h+'</h2>';
let current,timer;
function show(phase,left,right,buttons=[]){
  document.querySelectorAll('.track b').forEach((b,i)=>b.className=i<phase?'past':i===phase?'now':'');
  el('visual').innerHTML=left;
  el('story').innerHTML=right;
  const row=document.createElement('div');
  row.className='actions';
  buttons.forEach(([label,action],i)=>{
    const btn=document.createElement('button');
    btn.textContent=label;
    if(!i)btn.className='primary';
    btn.onclick=()=>{row.querySelectorAll('button').forEach(b=>b.disabled=true);Promise.resolve(action()).catch(fail);};
    row.append(btn);
  });
  el('story').append(row);
}
function fail(e){
  clearInterval(timer);
  el('story').textContent='Expérience suspendue. '+e.message;
}
function start(which){
  clearInterval(timer);
  current?.terminate();
  const worker=current=new Worker(workerURL);
  worker.onerror=()=>{if(worker===current)fail(Error('Impossible de charger le moteur.'));};
  const ask=data=>new Promise(resolve=>{
    worker.onmessage=e=>{if(worker===current)resolve(e.data);};
    worker.postMessage(data);
  });
  for(const key of ['a','b','c','random'])el(key).classList.toggle('active',which===key);
  const random=which==='random';
  const seed=random?crypto.getRandomValues(new Uint32Array(2)).join('-'):RUN.seed;
  const index=random?crypto.getRandomValues(new Uint32Array(1))[0]%laws.length:which==='c'?RUN.surprise:RUN.pair[which==='a'?0:1];
  const law=laws[index],cards=controls(seed),get=id=>cards.find(c=>c.id===id);
  const trace={seed,controls:cards,observations:[],decisions:[],execution:[]};
  const lab=()=>({controls:cards,observations:trace.observations});
  el('run').textContent=(random?'Tirage libre':'Monde '+which.toUpperCase())+' · '+seed+' · Calcul local';
  el('export').disabled=false;
  el('export').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(trace,null,2)],{type:'application/json'}));
    a.download='GSA-'+seed+'-'+which+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  };
  const use=id=>{
    if(trace.observations.some(e=>e.id===id))throw Error('Cristal déjà essayé.');
    const from=trace.observations.at(-1)?.to??[0,0];
    const result={id,source:'E'+(trace.observations.length+1),from,to:move(law,get(id),from)};
    trace.observations.push(result);
    return result;
  };
  const history=()=>'<div class="history">'+trace.observations.map(e=>
    `<div class="row">${gem(get(e.id).features,'mini')}<span><b>${e.id}</b><br><small>${describe(get(e.id).features)}</small></span><strong>${arrow(step(e))}</strong></div>`).join('')+'</div>';
  const hypothesis=(q,review)=>q.keys.map((k,i)=>{
    const p=JSON.parse(q.plan.predictions[i].values[0]);
    const ok=review?.answers[i].status==='compatible';
    return line(k.join(' + '),arrow(p)+(review?(ok?' ✓':' ×'):''),review?(ok?'good':'bad'):'');
  }).join('');
  async function initial(){
    show(0,tag('GSA · Observations'),'<p>GSA choisit des cristaux différents les uns des autres.</p>');
    for(let i=0;i<4;i++){
      const q=await ask(lab());
      if(q.kind!=='survey')throw Error('Observation manquante.');
      trace.decisions.push(q);use(q.id);
    }
    const q=await ask(lab());
    if(q.kind!=='experiment')throw Error('Aucun test décisif.');
    trace.decisions.push(q);
    const left=title('01 / Les mesures','Quatre activations')+history();
    show(0,left,title('Hypothèses compatibles',q.keys.length+' lois en concurrence')+
      '<p>Ces explications reproduisent toutes les quatre observations. GSA cherche un cristal qui les ferait prédire des directions différentes.</p><div class="panel">'+hypothesis(q)+'</div><p class="muted">Les flèches indiquent les prévisions pour '+q.id+', choisi par GSA.</p>',
      [['Voir le test choisi →',()=>probe(q)]]);
  }
  function probe(q,result){
    const card=get(q.id);
    const review=result && verifiedTrial(q.plan,result.source,result.from,result.to);
    const keep=review?.unique;
    const left=title('02 / Expérience',q.id+' · '+describe(card.features))+gem(card.features)+hypothesis(q,review);
    if(!result){
      show(1,left,title('Prévisions enregistrées','Un geste pour trancher')+
        '<p>GSA a choisi ce cristal parmi '+(cards.length-trace.observations.length)+' encore intacts. Chaque loi annonce un résultat distinct. Le monde attend l’activation.</p><div class="answer">Les prévisions sont déjà inscrites dans la trace exportable.</div>',
        [['Activer '+q.id,()=>probe(q,use(q.id))]]);
      const detail=document.createElement('div');
      detail.className='params';
      detail.innerHTML=tag('Propriétés observables')+Object.entries(card.features).map(([k,v])=>line(k,labels[k][v])).join('');
      el('story').append(detail);
      return;
    }
    trace.review=review;
    show(1,left,title('Retour observé',q.id+' déplace le mobile '+arrow(step(result)))+
      (keep==null?'<p>Toutes les hypothèses sont contredites. GSA doit enrichir sa description et reprendre les mesures.</p>':
        '<p>Une seule hypothèse survit parmi les lois proposées.</p><div class="answer"><b>'+q.keys[Number(keep)].join(' + ')+'</b></div>')+
      (random||which==='c'?'':'<p class="muted">Les mondes A et B produisent les mêmes quatre premières mesures. Ce geste révèle leur différence.</p>'),
      [['Poursuivre la recherche →',freeze]]);
  }
  async function freeze(){
    const extra=[];
    for(;;){
      const q=await ask(lab());trace.decisions.push(q);
      if(q.kind==='measure'){extra.push(use(q.id));continue;}
      if(q.kind!=='freeze')throw Error('Loi insuffisamment établie.');
      const left=title('03 / Loi apprise',q.law.keys.join(' + '))+q.law.entries.map(e=>
        line(describe(e.when),arrow(JSON.parse(e.outcome)))).join('')+
        '<p class="muted panel">Les autres propriétés disparaissent de la règle la plus simple compatible avec les mesures.</p>';
      const tests=q.checks.map(c=>line(c.id+' · '+describe(get(c.id).features),arrow(c.delta))).join('');
      show(2,left,title('Modèle figé','Deux prédictions à vérifier')+
        (extra.length?'<p>Mesure supplémentaire effectuée avec '+extra.map(e=>e.id+' '+arrow(step(e))).join(', ')+'.</p>':'')+
        '<p>GSA annonce les deux résultats avant d’activer ces cristaux.</p><div class="panel">'+tests+'</div>',
        [['Vérifier les deux prédictions',()=>{
          for(const c of q.checks)if(arrow(step(use(c.id)))!==arrow(c.delta))throw Error('Prévision contredite.');
          show(2,left,title('Vérification','Deux résultats confirmés')+tests+
            '<div class="answer">La loi reste figée. Le labyrinthe et la sortie vont maintenant être révélés.</div>',
            [['Découvrir le défi →',()=>challenge(q.law)]]);
        }]]);
      return;
    }
  }
  async function challenge(rule){
    const {map,start,goal,distance}=maze(seed);
    const remaining=cards.filter(c=>!trace.observations.some(o=>c.id===o.id));
    const task={map,start,goal,law:rule,controls:remaining};
    const plan=await ask(task);
    if(plan.status!=='complete')throw Error('Aucun trajet complet.');
    trace.challenge=task;trace.plan=plan;
    let running=false;
    const path=[start];
    function display(){
      const n=trace.execution.length,done=n===plan.steps.length;
      const center=p=>p.map(k=>k*32+16).join(',');
      const walls=map.flatMap((row,y)=>[...row].map((c,x)=>c==='#'?`<rect x="${32*x}" y="${32*y}" width="31" height="31" rx="4" fill="#31535b"/>`:'')).join('');
      const board=`<svg class="board" viewBox="0 0 352 352" aria-label="Trajet dans le labyrinthe">${walls}
        <polyline points="${path.map(center).join(' ')}" stroke="#6ac3ad" stroke-width="5" fill="none" stroke-linejoin="round"/>
        <g transform="translate(${center(goal)})"><rect x="-10" y="-10" width="20" height="20" rx="2" fill="none" stroke="#ffc66a" stroke-width="4"/></g>
        <g transform="translate(${center(path.at(-1))})"><circle r="9" fill="#a2f3dd"/><circle r="4" fill="#115450"/></g></svg>`;
      const right=title('04 / Défi inédit',done?'Sortie atteinte':plan.steps.length+' gestes déjà planifiés')+
        '<p>Les '+remaining.length+' cristaux autorisés sont tous nouveaux. Le plan complet est enregistré avant le premier geste.</p>'+
        '<div class="metrics"><span><b>'+n+' / '+plan.steps.length+'</b>positions confirmées</span><span><b>'+distance+'</b>distance minimale</span></div>'+
        '<div class="script">'+plan.steps.map((s,i)=>`<code class="${i<n?'done':i===n?'next':''}">${s.input}</code>`).join('')+'</div>'+
        (done?'<div class="answer">Le moteur a vérifié chaque position et la sortie. Aucun nouvel apprentissage dans le labyrinthe.</div>':'');
      const buttons=done?[['Rejouer',()=>startOver()],['Nouveau tirage',()=>el('random').click()]]:
        [[running?'Pause':'Exécuter le plan',()=>{running=!running;clearInterval(timer);if(running)timer=setInterval(next,210);display();}],
         ['Un geste',()=>{clearInterval(timer);running=false;next();}]];
      show(3,board+'<p class="muted panel">● Mobile &nbsp; □ Sortie &nbsp; · &nbsp; Départ en ('+start.join(', ')+')</p>',right,buttons);
    }
    function next(){
      const i=trace.execution.length,s=plan.steps[i];
      if(!remaining.some(c=>c.id===s.input))throw Error('Commande interdite.');
      const pos=move(law,get(s.input),path.at(-1));
      const status=reviewStep(plan,i,s.input,i?'T'+i:'challenge','T'+(i+1),{x:pos[0],y:pos[1]},false);
      if(status!=='confirmed'||map[pos[1]]?.[pos[0]]!=='.'){fail(Error('Trajet contredit.'));return;}
      path.push(pos);trace.execution.push({pos,status});
      if(i+1===plan.steps.length){
        clearInterval(timer);
        if(pos.join()!==goal.join())throw Error('Destination incorrecte.');
      }
      display();
    }
    display();
  }
  const startOver=()=>start(which);
  initial().catch(fail);
}
for(const key of ['a','b','c','random'])el(key).onclick=()=>start(key);
start('a');
