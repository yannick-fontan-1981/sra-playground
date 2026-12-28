// C13 at the level of the principle: on which available situation
// would equally simple specialisations disagree? Keep the initial domain
// even after withdrawal, so that an alternative can still be tested.
const vote=(rule,facts)=>rule.when.every(([k,v])=>facts[k]===v);
const distance=(a,b)=>Object.keys(a).filter(k=>a[k]!==b[k]).length;
export class PrincipleAgenda {
  #domain;
  #rivals;
  #visited=[];
  constructor(lab){
    const {phase,rule}=lab.state();
    if(phase!=='adopted')throw Error('no adopted principle to challenge');
    this.#domain=rule;
    this.#rivals=lab.alternatives();
  }
  choose(available,lab){
    const history=lab.checkpoint().events;
    const options=[];
    for(const {source,facts} of available){
      if(!vote(this.#domain,facts)||history.some(e=>e.source===source)||
         this.#visited.some(e=>e.source===source))continue;
      const predictions=this.#rivals.map(r=>vote(r,facts)?r.predict:'restore');
      const conflict=new Set(predictions).size;
      const novel=!this.#visited.some(e=>distance(e.facts,facts)===0);
      const separation=Math.min(...history.map(e=>distance(e.facts,facts)));
      options.push({source,novel,conflict,separation,predictions});
    }
    const [selected]=options.sort((a,b)=>Number(b.novel)-Number(a.novel)||
      b.conflict-a.conflict||b.separation-a.separation);
    if(!selected)return;
    const {source,facts}=available.find(r=>r.source===selected.source);
    this.#visited.push({source,facts:{...facts}});
    return {source,options};
  }
}
