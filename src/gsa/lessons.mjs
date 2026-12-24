// A suggestion describes a relation between observable predicates. Neither
// rankings nor commands can be submitted through this interface. Testimony is
// never a witness. Evidence stays in the episode's ordinary Knowledge journal.
const observations = new Set([
  'actor','ambiguous','highlight','parallel','contact','outlets','control',
  'route','reversible','endpoints','opening','separate','persistent','sources',
  'compatible','receivers','different','concurrent','required','complete',
]);
const outcomes = new Set([
  'one-moved','both-moved','none-moved','active','inert','shared-result',
  'distinct-results','matching-reception','mismatched-reception','credit',
  'incomplete','depleted','unchanged-population','opposite-entry','disconnected',
  'translates','stays','linked-displacement','single-displacement',
]);
const origins=new Set(['human','sic','llm']);
const valid=(list,domain)=>Array.isArray(list)&&list.length>0&&list.length<=domain.size&&
  [...list].every(x=>domain.has(x))&&new Set(list).size===list.length;

export function distill(statement) {
  if(!statement||Object.getPrototypeOf(statement)!==Object.prototype||
      Reflect.ownKeys(statement).some(key=>!['origin','given','expect','against'].includes(key)))
    throw Error('Expected a relational suggestion only');
  const {origin,given,expect,against}=statement;
  if(!origins.has(origin)||!valid(given,observations)||!outcomes.has(expect)||
      !valid(against,outcomes)||against.includes(expect))throw Error('Invalid or unfalsifiable suggestion');
  return Object.freeze({origin,given:Object.freeze([...given].sort()),expect,
    against:Object.freeze([...against].sort())});
}

export const principles=Object.freeze([
  distill({origin:'human',given:['ambiguous','highlight'],expect:'one-moved',against:['both-moved','none-moved']}),
  distill({origin:'human',given:['required','receivers','complete'],expect:'credit',against:['incomplete']}),
  distill({origin:'llm',given:['endpoints','different','separate'],expect:'distinct-results',against:['shared-result']}),
  distill({origin:'llm',given:['parallel','contact'],expect:'linked-displacement',against:['single-displacement']}),
  distill({origin:'sic',given:['opening','persistent','sources'],expect:'shared-result',against:['distinct-results']}),
  distill({origin:'sic',given:['route','reversible','opening'],expect:'opposite-entry',against:['disconnected']}),
  distill({origin:'sic',given:['control','outlets','separate'],expect:'depleted',against:['unchanged-population']}),
  distill({origin:'sic',given:['contact','compatible','receivers'],expect:'matching-reception',against:['mismatched-reception']}),
]);

export class Lessons {
  constructor(knowledge,origins=['llm','human','sic'],statements=principles) {
    this.k=knowledge;
    this.pending=new Map();
    this.rules=origins.length?statements.map(distill).filter(r=>origins.includes(r.origin)):[];
    this.generated=new Set();
  }
  // context identifies which observable conditions are stable across scenes
  // within this universe. Declare it before selecting a candidate action.
  ask(cues,context,subject='interaction') {
    if(!valid(cues,observations))throw Error('Unknown observation');
    const suggestions=[];
    for(const {given,expect,against,origin}of this.rules) {
      if(!given.every(v=>cues.includes(v)))continue;
      const id=this.k.expect({scope:'lessons',subject,relation:'anticipates',object:expect,
        when:{given,context},alternative:against});
      const prior=this.k.status(id);
      suggestions.push({id,given,expect,against,origin,prior,
        admissible:prior.no===0});
    }
    return suggestions;
  }
  // A conjecture with an internal derivation goes through the same
  // prospective test. It cannot be supplied by the teacher interface.
  infer(subject,given,expect,against){
    if(!valid(given,observations)||!outcomes.has(expect)||!valid(against,outcomes)||against.includes(expect))
      throw Error('Invalid inferred relation');
    const id=this.k.expect({scope:'derivation',subject,relation:'anticipates',object:expect,
      when:{given:[...given].sort()},alternative:against});
    this.generated.add(id);
    const prior=this.k.status(id);
    return {id,given,expect,against,origin:'inferred',prior,admissible:prior.no===0};
  }
  predict(suggestions,before) {
    if(!before||this.pending.has(before))throw Error('Duplicate or missing observation');
    const claims=suggestions.map(({id,origin})=>{
      const {relation,object,alternative,when,scope}=this.k.meaning(id);
      const accepted=origin==='inferred'?scope==='derivation'&&this.generated.has(id):
        scope==='lessons'&&this.rules.some(r=>r.origin===origin&&r.expect===object&&
          String(r.given)===String(when.given)&&String(r.against)===String(alternative));
      if(relation!=='anticipates'||!accepted)
        throw Error('No such suggestion');
      return {id,origin,expect:object,against:alternative};
    });
    this.pending.set(before,claims);
    return structuredClone(claims);
  }
  receive(before,ref,findings,credit=false) {
    const trials=this.pending.get(before);
    if(!trials||!ref)return [];
    if(!Array.isArray(findings)||!findings.every(x=>outcomes.has(x)&&x!=='credit'))
      throw Error('Credit requires a public transition');
    this.pending.delete(before);
    // When the next visible scene belongs to another problem, only the
    // official outcome may test a forecast. Do not borrow its new objects.
    const measured=credit?['credit']:findings;
    return trials.flatMap(({id,origin,expect,against})=>{
      const yes=measured.includes(expect);
      const no=against.some(x=>measured.includes(x));
      if(yes===no)return [];
      const proof=this.k.justify(id,yes,{kind:origin==='inferred'?'derived-test':'distilled',source:before,ref,origin,measured});
      return [{id,origin,yes,proof}];
    });
  }
  reset(){this.pending.clear()}
}
