// The factors and the games to be compared live exclusively in the
// evaluator. Order controls measurement throughput, never pilot choices.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { read, evidence, digest } from './harness.mjs';
import { inputs, worker, inspect, pathFor } from './panel.mjs';
import { bankKeys,experiences } from './restrict.mjs';

const file=fileURLToPath(import.meta.url);
import { views as transformed } from './robustness.mjs';
const views=['native','combined'];
const perspectives=name=>name==='margins'?['native',...transformed]:views;
const counted=p=>'counted-'+p;
const generated=k=>k+'-generated';
const filters=['nobanks','defaultopen','effectsalone','defaulteffects','lawsalone','filteredhid','filtered'];
const banks=Object.keys(bankKeys).filter(k=>!['effects','laws'].includes(k));
const histories=['nobanks','filteredan','filtered',...banks.flatMap(k=>[k+'alone',k+'absent'])];
const previous=read(evidence+'U56f-inheritance.json').contrasts;
const filterArms=[
  ['nobanks','defaultopen','effectsalone','defaulteffects'],
  ['nobanks','lawsalone','effectsalone','filteredhid'],
  ['defaultopen','lawsalone','defaulteffects','filteredhid'],
];
const oneBank=banks.map(k=>['nobanks',k+'alone',k+'absent','filtered']);

// Register arms before reading their outcomes. Order: neither, A, B, both.
const interventions=[
  ['SS05','reflection','disclosure'],
  ['SS06','returns','reserve'],
  ['SS07','induction','combination'],
  ['SS08','exchange','shape'],
  ['TRCP','completion','mixtures'],
  ['CWSE','joint','remote'],
  ['TR87','hierarchy','edits'],
  ['CRAF','joining','splitting'],
  ['GARE','backward','relay'],
  ['SELE','calibration','chain'],
  ['PORT','frame','stream'],
  ['DIM3','carry','rebind'],
];
const joint='filtered-generated';
const ablation=(a,b)=>['filtered-drop'+a+'plus'+b,'filtered-drop'+b,'filtered-drop'+a,joint];

export function study(name){
  const cases=[],groups=[],factors=[];
  let reference=joint;
  const add=(c,v,modes,tests,names)=>{
    cases.push(...modes.map(k=>[c,v,counted(k)]));
    groups.push(...tests.map(t=>[c,v,t]));
    factors.push(...names.map(t=>[c,v,t]));
  };
  for(const view of perspectives(name)){
    if(name==='inheritance'){
      for(const c of previous.hidOnly.gains)
        add(c,view,filters.map(generated),filterArms.map(row=>row.map(generated)),
          [['permissions','effects'],['laws','effects'],['context','effects']]);
      for(const c of previous.anOnly.gains)
        add(c,view,histories.map(generated),oneBank.map(row=>row.map(generated)),
          banks.map(k=>[k,'remainder']));
    }else if(name==='reacquisition'){
      const observe=x=>x+'-recording';
      const modes=['nobanks',...experiences,'episodesalone','filtered'].map(observe);
      const noBand=['nobanks-unbanded','firsthand-unbanded'];
      const tests=[
        ['nobanks','horizontals','verticals','firsthand'].map(observe),
        ['nobanks','minimalx','minimaly','minimalpair'].map(observe),
        [...noBand,observe('nobanks'),observe('firsthand')],
      ];
      reference=observe('firsthand');
      // Crossed controls are run on the positive recipient of the
      // previous withdrawal. Generalization uses the full panel separately.
      add('SKBN',view,[...modes,...noBand],tests,[['horizontal','vertical'],
        ['one-horizontal','one-vertical'],['experience','compartments']]);
    }else if(name==='induction'){
      const run=k=>k+'-coupledtrace';
      const core=['opencontacts','selfrelations','selfeffects','selftaught'];
      reference=run('selftaught');
      const arms=['opencontacts','onlylink','nolink','selfrelations'];
      for(const code of ['LS19','LS20']){
        const modes=[...core,'onlylink','nolink','opposedlink'];
        add(code,view,modes.map(run),[core.map(run),arms.map(run)],
          [['relations','actions-and-effects'],['composition','other-relations']]);
      }
      const prefs=['opencontacts','selfactions','selfsites','selfchoices'];
      const observations=['opencontacts','selfchoices','selfoutcomes','selfeffects'];
      for(const code of ['ELAS','RECR']){
        const modes=[...core,'selfactions','selfsites','selfchoices','selfoutcomes'];
        add(code,view,modes.map(run),[core.map(run),prefs.map(run),observations.map(run)],
          [['relations','actions-and-effects'],['commands','sites'],['choices','outcomes']]);
      }
    }else if(name==='reliability'){
      const core=['selftaught','reliable','contrasting','prudent'];
      const run=k=>k+'-coupledtrace';
      const modes=[...core,'pooledsites','nositesprior'];
      reference=run('selftaught');
      for(const code of ['ELAS','RECR'])add(code,view,modes.map(run),[core.map(run)],
        [['site-support','contrast-after-silence']]);
    }else if(name==='discoveries'){
      // Selection only in the experiment parent. These two recordings of one
      // development universe are dependent replications.
      reference='reliable-discoveries';
      const policies=['passages','across','relativeexit','discoveries'];
      const teams=['localwalk','witnesswalk','inferredwalk','discoveries'];
      const directions=['blindwalk','noreversal','nofacing','discoveries'];
      const extra=['matches','nolocality','noreciprocal'];
      const prefix=list=>list.map(p=>'reliable-'+p);
      const modes=prefix([...new Set([...extra,...policies,...teams,...directions])]);
      add('ETAG',view,modes,[policies,teams,directions].map(prefix),
        [['conditions-across-views','priority-by-analogy'],['D02','C05'],['directional','stationary']]);
    }else if(name==='access'){
      // Development case only. A transformed rendering is a second
      // measurement of that same universe. Separate full-panel controls
      // test for unintended activations.
      const use=mode=>'reliable-'+mode;
      const final='analogicalaccess';
      reference=use(final);
      const tests=[
        ['noaccesslogic','noconsequence','noabduction',final],
        ['nomapnorules','singlebarrier','noaccessmap',final],
        ['nofieldnoroute','noboundary','noinspection',final],
        ['nofencenofuel','nosupply','noboundary',final],
        ['norecallnolayout','noalignment','norecall',final],
        ['nobudgetmemory','nohorizon','nolastinggauge',final],
      ];
      const modes=[...new Set(['alternateframes','singletexture',...tests.flat()])];
      add('SWCH',view,modes.map(use),tests.map(q=>q.map(use)),
        [['L03','J08'],['retained-layout','all-constituents'],
         ['survey','aligned-boundary'],['aligned-boundary','gauge'],
         ['recall-control','correspondence'],['refill-transfer','remaining-contacts']]);
    }else if(name==='margins'){
      reference='reliable-pairedaccess';
      const modes=['alternateframes','pairedmargin','analogicalaccess','pairedaccess'].map(t=>'reliable-'+t);
      add('SWCH',view,modes,[modes],[['ticks-beside-bar','conditional-access']]);
    }else if(name==='matching'){
      if(view!=='native')continue;
      reference='reliable-coupledtrace';
      const modes=[reference,'reliable-literalmatches','reliable-matches'];
      for(const code of ['ETAG','HDDM'])add(code,view,modes,[],[]);
    }else if(name==='beliefs'){
      if(view!=='native')continue;
      const contracts=read(evidence+'U58g-native-operations.json').contracts;
      const observed=contracts.find(x=>x.id==='K06').games;
      reference='reliable-coupledtrace';
      const modes=[reference,'reliable-equalbeliefs','reliable-broadbelief','reliable-specificbelief'];
      for(const code of observed)add(code,view,modes,[],[]);
    }else if(name==='qualified'){
      reference='reliable-coupledtrace';
      for(const [code,a,b]of interventions){
        const omit=k=>'reliable-without'+k;
        const modes=[omit(a+'plus'+b),omit(b),omit(a),reference];
        add(code,view,modes,[modes],[[a,b]]);
      }
    }else if(name==='cooperation'){
      for(const [c,a,b]of interventions){
        const modes=ablation(a,b);
        add(c,view,modes,[modes],[[a,b]]);
      }
    }else throw Error('Unknown experiment');
  }
  assert.equal(cases.length,new Set(cases.map(r=>r.join('/'))).size);
  assert.equal(factors.length,groups.length);
  return {cases,groups,factors,reference};
}

// Parallel children run the same view for their entire life. A fresh
// isolated policy process still plays each individual game.
export async function qualify(root,name,parallelism=2){
  const manifest=inputs();
  assert(Number.isInteger(parallelism)&&parallelism>0&&parallelism<=12);
  const {cases}=study(name);
  for(const v of perspectives(name)){
    const targets=cases.filter(([,view])=>view===v);
    if(!targets.length)continue;
    const bins=Array.from({length:parallelism},()=>[]);
    for(const [i,t]of targets.entries())bins[i%bins.length].push(t);
    await Promise.all(bins.map(tasks=>new Promise((resolve,reject)=>{
      const p=spawn(process.execPath,[file,'--worker',root,JSON.stringify(manifest),JSON.stringify(tasks)],
        {stdio:['ignore','inherit','inherit'],windowsHide:true});
      p.once('exit',code=>code===0?resolve():reject(Error('Measurement worker exited '+code)));
      p.once('error',reject);
    })));
    assert.deepEqual(inputs(),manifest,'Source changed during comparison');
    const hashes=targets.map(([code,view,policy])=>{
      const row=inspect(read(pathFor(root,policy,view,code)),{...manifest,view,policy});
      assert.equal(row.source,manifest.source);
      return row.receipt;
    });
    console.log(v,targets.length,digest(hashes));
  }
}

if(process.argv[1]===file){
  const [name,root,a,b]=process.argv.slice(2);
  if(name==='--worker'){
    const manifest=JSON.parse(a);
    const tasks=JSON.parse(b);
    assert(new Set(tasks.map(t=>t[1])).size<=1);
    for(const [code,view,policy]of tasks)await worker(root,{...manifest,view,policy},[code],false);
  }else await qualify(root,name,Number(a??2));
}
