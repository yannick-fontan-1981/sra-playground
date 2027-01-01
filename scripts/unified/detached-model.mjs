// Examiner-only loader for the autonomy control. Link a separate module
// graph. Only the measured functions below survive from mixed modules.
// It never edits the checkout or the ordinary reference imports.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const root=new URL('../../src/',import.meta.url);
const graphSuffix='?relations-without-proposals';
const common='gsa/knowledge/common/',atlas='gsa/knowledge/atlas/',factors='gsa/factors/';
const name=(base,stem)=>base+stem+'.mjs';
const pureParts=new Map([
  [name(atlas,'address-reader'),[[7,7],[20,57]]],
  [name(atlas,'address-intent'),[[10,45]]],
  [name(atlas,'address-conditions'),[[4,5],[7,77]]],
  [name(atlas,'conditional-argument'),[[4,5],[10,12],[15,42]]],
  [name(atlas,'projects'),[[11,18]]],
  [name(factors,'visits'),[[32,43]]],
  [name(factors,'itinerary'),[[115]]],
  [name(factors,'allowance'),[[1,1],[7,22]]],
  [name(factors,'continuations'),[[1,65]]],
  [name(factors,'effect-arguments'),[[4,5],[8,8],[12,38]]],
  [name(factors,'relative-edits'),[[17,27]]],
  [name(factors,'regularities'),[[4,5],[7,7],[9,124]]],
  [name(factors,'diverse-search'),[[45,61]]],
  [name(factors,'site-roles'),[[4,4],[8,34]]],
  [name(factors,'references'),[[6,6],[10,87]]]
]);
// Directional conversion retains visual measurements and the local step
// relation. No historical task, ordering, plan, abandonment or command.
const measurements=new Map([
  [name(factors,'tiling'),[[4,54]]],
  [name(atlas,'pledges'),[[109,176]]],
  [name(atlas,'contact-observation'),[[4,73]]]
]);
const denied=['coexistence','learner','reading-order','field-reader',
  'placement-reader','complementary-roles','address-restoration','address-recovery',
  'address-discharge','address-analogy','address-cooperation','inventory-reader','indicator-reader','indicator-hedge'].map(t=>name(atlas,t));
const digest=t=>createHash('sha256').update(t).digest('hex');
const loaded=new Map();
export async function detached(entry='model'){
  assert(['model','inquiry','inherited','acquisition','episode','conditioned','mobile'].includes(entry));
  if(loaded.has(entry))return loaded.get(entry);
  const privateGraph=entry==='model'?graphSuffix:'?'+entry+'-without-proposals';
  const fragments=entry==='mobile'?new Map([...pureParts,...measurements]):pureParts;
  const records=new Map();
  const hooks=registerHooks({
    resolve(specifier,options,next){
      if(!options.parentURL?.endsWith(privateGraph))return next(specifier,options);
      assert(/^\.\.?\//.test(specifier),'Non-local dependency');
      const request=new URL(specifier,options.parentURL);
      assert(request.href.startsWith(root.href)&&!request.search&&!request.hash);
      return {shortCircuit:true,url:request.href+privateGraph};
    },
    load(url,options,next){
      if(!url.endsWith(privateGraph))return next(url,options);
      assert(url.startsWith(root.href));
      const path=url.slice(root.href.length,-privateGraph.length);
      assert(!denied.includes(path),path);
      if(entry==='mobile')assert(!['layered-plans','projects-solver','causal-order','turnstile','supports','staging'].some(s=>path===name(atlas,s)),path);
      if(entry==='acquisition'||entry==='episode'||entry==='conditioned'||entry==='mobile')assert(!['common-coverage','inherited','possibility-family','supplied']
        .some(stem=>path===name(common,stem)),path);
      assert(!['supplied','inspect-schedules','legacy-schedules'].some(s=>path===name(common,s)),path);
      assert(/^(?:gsa|logos-engine)\//.test(path)&&/\.(?:mjs|ts)$/.test(path),path);
      const source=readFileSync(fileURLToPath(url),'utf8').replaceAll('\r\n','\n');
      const protection=path===name(atlas,'protect-schedule');
      if(protection)assert(entry==='inherited','historical protection in strict control');
      const parts=protection?[[1,37],[39,41]]:fragments.get(path);
      const lines=source.split('\n');
      const kept=parts?parts.map(([a,b])=>lines.slice(a-1,b).join('\n')).join('\n'):source;
      if(protection)assert(!kept.includes('.rank')&&lines[37].includes('t.rank='));
      if(parts||path.startsWith(common))
        assert(!/\b(?:choose|conditional|sharedChoice|optionsFor|tour|create[A-Z][a-z]+Reader|coexistence)\s*\(/.test(kept),path);
      records.set(path,{hash:digest(kept),...(parts&&{parts,from:digest(source)})});
      if(!parts)return next(url,options);
      return {format:'module',source:kept,shortCircuit:true};
    }
  });
  try{
    const module=await import('../../src/gsa/knowledge/common/'+entry+'.mjs'+privateGraph);
    const createCommon=entry==='model'?module.createCommon:module.createInquiry;
    for(const path of fragments.keys())assert(records.has(path),path);
    const receipt=Object.fromEntries([...records].sort(([a],[b])=>a<b?-1:a>b?1:0));
    loaded.set(entry,{createCommon,receipt});
    return loaded.get(entry);
  }finally{hooks.deregister()}
}
