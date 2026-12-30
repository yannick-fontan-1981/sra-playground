import { WorldGraph } from './world-schema.mjs';
import { ontology } from './ontology.mjs';
import {compileWorld} from './factors/symbolic-world.mjs';
export {compileWorld,seek,simulate,revise,revisions,identify} from './factors/symbolic-world.mjs';

const strip = f => f.replace(/^!/, '');
const ordered = values => [...values].sort();

export function explainWorld(spec,knowledge,scope,graph=new WorldGraph(scope,0,ontology)){
  const w=compileWorld(spec);
  const term=x=>scope+'/entity/'+x, atom=f=>scope+'/relation/'+strip(f);
  const claims=[];
  for(const [name,role] of Object.entries(w.entities))
    graph.node(term(name),'entity',{role});
  for(const f of w.atoms){
    const [predicate,...roles]=f.split('.');
    const id=graph.node(atom(f),'relation',{predicate,latent:w.latent.has(f),initial:w.start.has(f)});
    roles.forEach((role,i)=>graph.link(id,'argument/'+i,term(role),'hypothesis'));
  }
  const goal=graph.node(scope+'/objective','satisfaction',{scope});
  for(const f of w.goal)graph.link(goal,f.startsWith('!')?'excludes':'requires',atom(f),'objective');
  for(const cue of w.coherences)graph.node(scope+'/'+cue,'concept',{cue});
  for(const [i,r] of w.rules.entries()){
    const event=graph.node(scope+'/event/'+i,'intervention',{op:r.op});
    for(const [j,x] of r.op.split('.').slice(1).entries())graph.link(event,'role/'+j,term(x),'hypothesis');
    for(const f of r.pre)graph.link(event,f.startsWith('!')?'excludes':'requires',atom(f),'hypothesis');
    for(const f of r.post)graph.link(event,f.startsWith('!')?'clears':'establishes',atom(f),'hypothesis');
    const id=knowledge.expect({scope,subject:r.op,relation:'conditional-change',
      when:{all:ordered(r.pre)},object:ordered(r.post),alternative:'different guard or response'});
    knowledge.bind(graph,event,id);
    for(const cue of w.coherences)graph.link(event,'motivatedBy',scope+'/'+cue,'expectation');
    claims.push(id);
  }
  return {world:w,claims,graph};
}
