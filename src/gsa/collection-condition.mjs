// HID only. A count match and a shared visual attribute open a question.
// The display can report progress without being the cause of access.
import { WorldGraph } from './world-schema.mjs';
import { compileOntology } from './ontology.mjs';
import { landingOntology } from './landing-hypotheses.mjs';

const data=structuredClone(landingOntology.data);
for (const [id,from,to,roles,alternative] of [
  ['collectionDisplay','population','population',['participant','indicator'],'unrelated tally or temporary switch'],
  ['completionAccess','population','site',['indicator','destination'],'optional objective or independent gate'],
]) {
  data.parents[id]=['dependence'];
  data.relations[id]=[from,to];
  data.schemas[id]={condition:id,from,to,roles,expects:'transformation',alternative,
    missing:id==='collectionDisplay'?'persistent change after departure':'change at completion and separate arrival',
    witness:'target',scope:'frame',exceptions:['unobservable','confounded'],source:'HID-02/collection'};
}
const ontology=compileOntology(data);
export function collectionGraph({frame,tick,marks,slots,goal,ink,changed}) {
  if (!marks.length || marks.length!==slots.length) return;
  const graph=new WorldGraph(frame,tick,ontology);
  graph.node('items','population',{points:marks,ink});
  graph.node('slots','population',{boxes:slots,ink});
  graph.node('gate','site',{point:goal,ink,changed});
  const count=graph.link('items','equalCount','slots');
  graph.echo(graph.link('items','collectionDisplay','slots','hypothesis'),[count]);
  graph.echo(graph.link('slots','completionAccess','gate','hypothesis'),[{ink,changed}]);
  return graph;
}

// Predicted states only. A repeated landing cannot count twice. Visiting a
// closed gate does not complete the plan, and unlocking is not arrival.
export function predictCollection(marks,goal,landings) {
  const remaining=new Set(marks.map(String));
  return landings.map(point=>{
    const collected=remaining.delete(String(point));
    const open=remaining.size===0;
    return {point,collected,filled:marks.length-remaining.size,open,
      reached:open && String(point)===String(goal)};
  });
}
