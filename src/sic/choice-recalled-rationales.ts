import {choiceRationale} from './choice-rationale.ts';
import {action,check,compareTerms,count,noun,pair,relate,sentences,site,type Clause} from './reasoning-english.ts';
type Box=readonly [number,number,number,number];
const where=(box:Box)=>site(box[0],box[1],'pixel');

export interface ServiceRecallFacts {
  selecting:boolean;selected?:number;jobs:readonly {material:number|null;input:number;output?:number;kind:string;selected:boolean;direct:number;compatible:number}[];
}
export function serviceRecallRationale(f:ServiceRecallFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];const job=f.selected===undefined?undefined:f.jobs[f.selected];
  if(f.selecting&&job){
    if(job.kind==='displayed_rewrite'){
      clauses.push(action('match',{subject:noun('material',{ink:job.material??undefined}),object:noun('receiver',{modifier:'displayed'}),negative:true}));
      clauses.push(action('supply',{subject:noun('rewrite',{modifier:'selected'}),object:noun('material',{ink:job.output}),
        purpose:action('match',{object:noun('receiver',{modifier:'displayed'})}),tense:'may'}));
    }else clauses.push(action('match',{subject:noun('material',{ink:job.material??undefined}),object:count('receiver',job.direct,undefined,'displayed')}));
    clauses.push(action('differ',{subject:noun('activity',{modifier:'selected'}),destination:{preposition:'from',term:noun('activity',{modifier:'required'})}}));
    clauses.push(action('require',{subject:noun('application'),object:noun('selection',{of:noun('activity',{modifier:'compatible'})})}));
  }else{
    clauses.push(action('match',{subject:count('activity',f.jobs.length,f.jobs.length,'selected'),object:noun('requirement',{of:noun('material',{modifier:'current'})})}));
    clauses.push(action('complete',{subject:noun('application',{modifier:'earlier'}),object:noun('level'),tense:'past'}));
    clauses.push(check(action('receive',{subject:noun('receiver',{modifier:'current',plural:true}),object:noun('material',{modifier:'required'})})));
  }
  return choiceRationale(f.selecting?'recall.service_select_matching_activity':'recall.service_apply_prepared_activities',sentences(...clauses),{...f},evidence);
}

export interface OutletRecallFacts {
  filled:number;outlet:boolean;release:boolean;box:Box;knownOutlet:Box;rank:number;directional:boolean;
  candidates:readonly {box:Box;filled:number;outlet:boolean;rank:number;order?:number}[];examined:readonly {box:Box;admitted:boolean}[];
}
export function outletRecallRationale(f:OutletRecallFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];
  if(f.outlet&&f.filled){
    clauses.push(action('occupy',{subject:count('pixel',f.filled,undefined,'material'),object:noun('outlet',{modifier:'measured',location:where(f.knownOutlet)})}));
    clauses.push(action('produce',{subject:noun('outlet',{modifier:'same'}),object:noun('progress',{modifier:'official'}),tense:'past'}));
    if(f.release)clauses.push(action('match',{subject:noun('control',{modifier:'current'}),object:noun('pattern',{modifier:'recorded'})}));
  }else if(f.filled){
    clauses.push(action('contain',{subject:noun('compartment',{modifier:'marked',location:where(f.box)}),object:count('pixel',f.filled,undefined,'material')}));
    clauses.push(action('rank',{subject:noun('compartment',{modifier:'filled',plural:true}),destination:{preposition:'before',term:noun('compartment',{modifier:'empty',plural:true})}}));
  }else{
    clauses.push(action('lack',{subject:noun('compartment',{modifier:'marked',location:where(f.box)}),object:noun('material')}));
    clauses.push(check(action('advance',{subject:noun('selection'),object:noun('process',{modifier:'marked'})})));
  }
  const rejected=f.examined.filter(candidate=>!candidate.admitted).length;
  if(rejected)clauses.push(action('satisfy',{subject:count('candidate',rejected,undefined,'earlier'),
    object:noun('requirement',{of:noun('control',{modifier:'matching'})}),negative:true}));
  const equal=f.candidates.filter(candidate=>candidate.rank===f.rank);
  if(equal.length>1)clauses.push(action('resolve',{
    subject:f.directional?noun('order',{of:noun('direction',{of:noun('outlet',{modifier:'measured'})})}):noun('boardOrder'),
    object:noun('tie',{of:count('compartment',equal.length)})}));
  return choiceRationale(f.outlet&&f.filled?'recall.outlet_reuse_scoring_site':f.filled?'recall.outlet_advance_available_material':'recall.outlet_test_empty_mark',sentences(...clauses),{...f},evidence);
}

export interface CatalogueRecallFacts {
  visited:number;total:number;distance:number;ties:number;factor:number;from:number;to:number;cycle:readonly number[];known:boolean;
  current:readonly number[];expected:readonly number[];target:readonly number[];
}
export function catalogueRecallRationale(f:CatalogueRecallFacts,evidence:readonly string[]){
  const clauses:Clause[]=[action('lack',{subject:count('card',f.total-f.visited,f.total,'unvisited'),object:noun('visit',{modifier:'recorded'})}),
    action('minimize',{subject:noun('route',{of:count('click',f.distance)}),object:noun('count',{of:noun('click',{plural:true})}),destination:{preposition:'among',term:noun('card',{modifier:'unvisited',plural:true})}})];
  if(f.ties>1)clauses.push(action('resolve',{subject:noun('order',{of:noun('control',{plural:true}),modifier:'rightward'}),object:noun('tie',{of:count('card',f.ties)})}));
  clauses.push(f.known?action('support',{subject:noun('return',{modifier:'earlier',plural:true}),object:noun('cycle',{of:count('value',f.cycle.length)}),tense:'past'})
    :check(action('follow',{subject:noun('control',{modifier:'current'}),object:noun('cycle',{of:count('value',f.cycle.length)})})));
  return choiceRationale(f.known?'recall.catalogue_shortest_unvisited_configuration':'recall.catalogue_test_new_factor_cycle',sentences(...clauses),{...f},evidence);
}

export interface CompartmentRecallFacts {
  phase:'feed'|'grow'|'connect'|'encounter';areas:readonly number[];reference:number;gate:readonly number[];rooms:readonly number[];
  feeding:readonly {participants:number;resources:number;links:number;score:number}[];food:number;grower:number;
}
export function compartmentRecallRationale(f:CompartmentRecallFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];
  if(f.phase==='feed'){
    const selected=f.feeding[0];
    if(selected){
      clauses.push(action('connect',{subject:noun('passage',{modifier:'selected'}),object:pair(count('piece',selected.participants),count('resource',selected.resources)),tense:'can'}));
      clauses.push(action('maximize',{subject:noun('selection'),object:noun('product',{of:pair(noun('count',{of:noun('piece',{plural:true})}),noun('count',{of:noun('resource',{plural:true})}))}),
        destination:{preposition:'among',term:count('passage',f.feeding.length,undefined,'compared')}}));
    }
    clauses.push(action('preserve',{subject:noun('passage',{modifier:'selected'}),object:noun('separation',{of:noun('reference',{modifier:'larger'})})}));
  }else if(f.phase==='grow'){
    clauses.push(compareTerms(count('pixel',f.areas[0]!),'is less than',count('pixel',f.reference)));
    clauses.push(action('occupy',{subject:count('piece',f.areas.length,undefined,'compatible'),object:noun('region',{modifier:'connected'})}));
    clauses.push(action('allow',{subject:noun('opening',{modifier:'remote'}),object:noun('turn',{modifier:'next'}),purpose:check(action('extend',{subject:noun('growth'),object:noun('piece',{modifier:'larger'})}))}));
    clauses.push(action('preserve',{subject:noun('opening',{modifier:'remote'}),object:noun('separation',{of:noun('reference')})}));
  }else if(f.phase==='connect'){
    clauses.push(compareTerms(count('pixel',f.areas[0]!),f.areas[0]===f.reference?'equals':'exceeds',count('pixel',f.reference)));
    clauses.push(action('require',{subject:noun('encounter',{of:noun('reference')}),object:noun('connection',{of:count('compartment',2)})}));
    clauses.push(check(action('complete',{subject:noun('encounter'),object:noun('request')})));
  }else{
    clauses.push(action('match',{subject:noun('shape',{of:noun('piece')}),object:noun('shape',{of:noun('reference')})}));
    clauses.push(check(action('change',{subject:noun('encounter'),object:noun('piece')})));
  }
  const choice = (why: Clause, expected?: Clause) =>
    choiceRationale('recall.compartment_'+f.phase,why,{...f},evidence,{ expected });
  if (f.gate.length !== 2 || !f.gate.every(v => Number.isSafeInteger(v) && v >= 0)
    || !f.areas.length || !f.areas.every(v => Number.isSafeInteger(v) && v > 0)
    || !Number.isSafeInteger(f.reference) || f.reference <= 0 || f.rooms.length !== 2
    || f.rooms[0] === f.rooms[1] || !evidence.length) return choice(sentences(...clauses));
  const gate = noun('passage',{location:site(f.gate[0]!+1,f.gate[1]!+1,'pixel')});
  const opens = action('open',{subject:gate});
  const isolated = action('keep',{subject:noun('passage',{article:'this'}),object:noun('reference'),
    destination:{preposition:'outside',term:noun('group')}});
  const largest = Math.max(...f.areas);
  const piece = noun('piece',{modifier:'largest',ink:f.grower});
  const size = action('cover',{subject:piece,object:count('pixel',largest)});
  const reference = action('cover',{subject:noun('reference'),object:count('pixel',f.reference)});
  if (f.phase === 'feed') {
    const pick = f.feeding[0];
    if (pick && pick.links === 1 && f.feeding.every((o,i) => o.links === 1 && o.participants > 0 && o.resources > 0
      && o.score === o.participants * o.resources && (i === 0 || o.score < pick.score))) {
      const why:Clause[] = [action('connect',{subject:gate,tense:'can',object:pair(
        count('piece',pick.participants,undefined,'small'),{...count('resource',pick.resources),ink:f.food})})];
      const rival = f.feeding[1];
      if (rival && f.feeding.slice(1).every(o=>o.score<=rival.score)) why.push(
        compareTerms(noun('score',{of:noun('passage',{article:'this'})}),'exceeds',
          noun('score',{of:noun('passage',{article:'a',modifier:'competing',with:pair(
            count('piece',rival.participants,undefined,'small'),{...count('resource',rival.resources),ink:f.food})})})));
      return choice(sentences(...why,isolated),check(relate('and',opens,
        action('use',{subject:noun('piece',{modifier:'small',plural:true}),object:noun('resource',{ink:f.food,plural:true})}))));
    }
  } else if (f.phase==='grow' && largest < f.reference) {
    return choice(sentences(relate('and',size,reference),
      action('allow',{subject:gate,object:count('turn',1,undefined,'additional'),purpose:check(
        action('increase',{subject:noun('size',{of:piece})}))}),isolated),
      check(relate('and',opens,action('increase',{subject:noun('size',{of:piece})}))));
  } else if (f.phase==='connect' && largest === f.reference) {
    const actors = pair(noun('piece',{ink:f.grower}),noun('reference'));
    return choice(sentences(action('cover',{subject:noun('piece',{article:'each'}),object:count('pixel',largest)}),
      action('connect',{subject:gate,object:count('compartment',2),tense:'can',purpose:
        action('test',{object:noun('encounter',{of:actors})})})),
      check(relate('and',opens,action('share',{subject:actors,object:noun('compartment',{article:'a'})}))));
  }
  return choice(sentences(...clauses));
}

export interface DisplayRecallFacts {
  period:number;offset:number;fromRight:boolean;reversed:boolean;preferred:boolean;index:number;distance:number;
  controls:readonly number[];receivers:readonly number[];wanted:boolean;options:readonly {index:number;preferred:boolean;distance:number}[];
}
export function displayRecallRationale(f:DisplayRecallFacts,evidence:readonly string[]){
  const clauses:Clause[]=[action('support',{subject:noun('return',{modifier:'successful'}),object:noun('spacing',{of:count('position',f.period)}),tense:'past'})];
  if(f.reversed)clauses.push(action('preserve',{subject:noun('reflection'),object:noun('spacing',{modifier:'measured'})}));
  clauses.push(f.preferred?action('differ',{subject:noun('setting',{modifier:'current'}),destination:{preposition:'from',term:noun('setting',{modifier:'required'})}})
    :check(action('change',{subject:noun('setting',{modifier:'untried'}),object:noun('indicator',{modifier:'remote',plural:true})})));
  clauses.push(action('minimize',{subject:noun('control',{modifier:'selected'}),object:noun('distance',{of:noun('indicator',{modifier:'distinct'})}),
    destination:{preposition:'among',term:count('control',f.options.filter(option=>option.preferred===f.preferred).length,undefined,'eligible')}}));
  if(f.options.some(option=>option.index!==f.index&&option.preferred===f.preferred&&option.distance===f.distance))clauses.push(action('resolve',{subject:noun('order',{modifier:'leftward'}),object:noun('tie')}));
  return choiceRationale('recall.display_revalidate_spacing_by_nearest_indicator',sentences(...clauses),{...f},evidence);
}
