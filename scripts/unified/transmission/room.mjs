// Examiner only. Reconstruct the *linked* U849 graph, stripping the
// proposal portions before any file is placed in the student directory.
import assert from 'node:assert/strict';
import {mkdirSync,readdirSync,readFileSync,writeFileSync,existsSync,lstatSync,realpathSync,
  mkdtempSync,renameSync,unlinkSync,rmdirSync} from 'node:fs';
import {dirname,resolve,relative,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {detached} from '../detached-model.mjs';
import {launch} from '../continuity/isolate.mjs';
import {policies} from '../retention-study.mjs';

const hash=x=>createHash('sha256').update(x).digest('hex');
const slash=p=>p.replaceAll(sep,'/');
const entry='scripts/unified/transmission/student.mjs';
const channel='src/gsa/factors/public-learner.mjs';
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
export const initialGraph='ebbea7e82595ea8bfcbfec39d4ed333f9e5354cf1aea3c8956179d9c751f982e';

export function checkSource(path,src){
  // There is one digest in canonical.ts. No calls to external services,
  // file system, dynamic loader, environment, generated code or clocks
  // other than the elapsed-time measurements of the reader are needed.
  src=src.replace(/^\s*\/\/.*$/gm,'');
  if(path==='src/logos-engine/canonical.ts')src=src.replace('globalThis.crypto.subtle.digest','digest');
  assert(!/(?:\bprocess\b|\bglobalThis\b|\b(?:fetch|eval|require|import|Function)\s*\(|import\.meta|\b(?:WebSocket|XMLHttpRequest|Deno|Bun)\b|['"\x60]node:)/.test(src),path);
}
export const extendedGraph='774dee0fb289abaed112962687af6bf411d29eac4d341c91333c7994aa5e230c';
export const pricedGraph='804177cf3cf82498a55b135a3ce4987155a59119bfb1539c6dd90144f7a4e567';
export const continuedGraph='0d7fec9e971b60b583d6850f4c6fb5f164b3a2d070031e7fdbab9a6d7b98084c';
export const reanchoredGraph='926fc77e7a923109c8d0750cd3ef91086da64fa59fc8e56977cf755aac1b6b0d';
export const recalledGraph='05737ea57333501b780632a7728ceff664a88e3e02fdb578b1262aeb4065f9c3';
export const groupedGraph='a6aa3449ecc850b8ee36bfe1d5ba22a654828d21393819efe2245dac3499370d';
export const provisionalGraph='6db653d75c5a7feed9d00821396664bb174b28f58a19331f156e1f503e2a16b4';
export const contingentGraph='f7440a9e2eb3bca3877a8bcad176dc8410b11ead4fd252916479c7191b27a014';
export function verifyPricing(live){
  assert.equal(hash(JSON.stringify(live)),contingentGraph);
  const priorRoles={...live,
    'gsa/knowledge/common/surface-inquiry.mjs':{hash:'4be79527be0068358b6c816e2a72b777f1bd0ea4c20bc7ba065e0329b0fc096f'}
  };
  assert.equal(hash(JSON.stringify(priorRoles)),provisionalGraph);
  const latest={...priorRoles,
    'gsa/knowledge/common/surface-inquiry.mjs':{hash:'f8b45e96fff422d5dadfbb484c338e5c100eabcf111c9172e3d9157341d7360f'},
    'gsa/knowledge/common/surface-search.mjs':{hash:'908b3f5923ea6cfd73cc76e89ce41754b19dca41ef8b514c2b528a3ab6120ecc'},
    'gsa/knowledge/common/relations.mjs':{hash:'6818a232da583e59ab840ac0e639e8e3293283e7236366bbf08136e6f9bed7bb'},
    'gsa/knowledge/common/agenda.mjs':{hash:'d8b11de59f167d17d5eaec407d4786d9daaecbf2cc00a0f6e35448e0efdda400'}};
  assert.equal(hash(JSON.stringify(latest)),groupedGraph);
  const current={...latest,
    'gsa/knowledge/common/motion-bounds.mjs':{hash:'ce5f4d4ac4302821a83f43a168d82c170254c7ea683fb46338e39efcf1f1bf76'},
    'gsa/knowledge/common/surface-inquiry.mjs':{hash:'6fbe7ac47e53bce7727b25fb33cc3bba13fab203d333188d3d51abddfe158865'},
    'gsa/knowledge/common/surface-program.mjs':{hash:'c74c4ba294a21eb5c998f2596a156485cb3cf9d22defd051f963adf2a7e8be69'}};
  assert.equal(hash(JSON.stringify(current)),recalledGraph);
  const recent={...current,
    'gsa/knowledge/common/surface-inquiry.mjs':{hash:'5f1edff6dd22b70942a7c8edf67775ab91a8a8f3facbc01b0dd00819fa837802'},
    'gsa/knowledge/common/capability-recall.mjs':{hash:'66c05e7a8ad7449434fbc86539c515c844f7d8cc13ffbaa3837f52ff66d1ed04'}};
  assert.equal(hash(JSON.stringify(recent)),reanchoredGraph);
  const receipt={...recent,
    'gsa/knowledge/common/surface-inquiry.mjs':{hash:'0175b9b68cdbbe9eb2b074c98031e4564dff83b6815e9799e1b185486afd99df'},
    'gsa/knowledge/common/surface-program.mjs':{hash:'76459b1d2ca864547712b3e62f4a1dafc260b9220534afa10244d379396982d1'},
    'gsa/knowledge/common/reachable.mjs':{hash:'f1a23c6aaba8416cedd7f05dda8ae66bffa81facf38136eea151fadff529d10f'}};
  // The extra connection is inside the existing continuation's budget.
  // Match the complete receipts of both earlier graphs as well.
  assert.equal(hash(JSON.stringify(receipt)),continuedGraph);
  const prior={...receipt,
    'gsa/knowledge/common/access-cuts.mjs':{hash:'ee1d7b87839db3ac9f0373e21922ae25208edfb6bc8a07ecb7757694b9d29195'}};
  assert.equal(hash(JSON.stringify(prior)),pricedGraph);
  const former={...prior,
    'gsa/knowledge/common/surface-inquiry.mjs':{hash:'fd0214cc083e32dd1580a5ccb74abaf81bbcbe81f782ffa0f46c38286be4108a'},
    'gsa/knowledge/common/surface-search.mjs':{hash:'5f95cd535b8be42755786acbb8ee3e13eba4f9439d9282b23fcfcaf10728a93c'}};
  assert.equal(hash(JSON.stringify(former)),extendedGraph);
}
const extra=['distributed-motion','distribution-conditions','recurring-roles','situated-profiles','situated-supply','situated-evidence',
  'release-planning','reserve-services','scope-affinity','concurrent-demand','intermittent-effect','survey-bounds','survey-services','reliability-services','competing-suppliers','admission-services','walking-regions','latent-membership','contingent-marks','competing-accounts','indirect-admission','opportunity-services','competing-uses','substitution-services','auxiliary-bearers','apparent-membership','occluded-properties','deferred-access','revocable-access','duration-of-need','conditional-effort','access-services','attainment-services','obligation-value','lesson-contract','admitted-relations','relative-fields','signed-constraints','reflected-influence',
  'scaled-observations','finite-symmetries','transfer-successors','successor-services','discrete-stock','anchor-through-contact','contact-passages','successive-effects','successive-references','inspect-horizon','prospective-visits','episodic-stock','conditional-traversal','carried-discrepancy','reconsider-motion',
  'extended-lessons','separable-attributes','secondary-travel','symbol-neighbors',
  'temporal-discrepancy','temporal-path','temporal-means','recurring-site','carry-affordance','aperture','recover-view','situated-travel',
  'relay-fields','conditional-rows','conditional-fields','contextual-influence',
  'labelled-collections','descriptive-classes','applied-classes',
  'illustrated-parts','staged-application','connected-assignments','prepared-contrast',
  'parallel-fields','local-constraints','trial-bindings','finite-allocations','marked-networks','collective-extent',
  'ordered-bands','shared-prefixes','sequence-coordination',
  'conditional-coverage','nested-offers','conditional-supply',
  'affine-frames','inscribed-controls','serial-fields','reciprocal-steps','repeated-protocols','conditional-signs','serial-exchange',
  'contact-transitions','translated-grounds','external-registers','cohort-surfaces','oriented-interactions','diminishing-plans','cohort-exchange',
  'interrupted-dividers','supported-patterns','competing-completions','projected-sequences',
  'scaled-registrations','correlated-sites','measured-transformations','extent-routing','priced-continuations','translated-actions',
  'receiving-sites','transport-clocks','transport-evidence','transport-obligations','obligation-profiles',
  'ordered-views','addressed-comparison','occurrence-collections','witness-continuity','recurring-witness',
  'gauged-fields','viable-prefixes','duration-services','sustained-operation',
  'scoped-references','observation-services','scope-experiments',
  'effect-properties','affinity-inquiry','service-domains','service-properties'];
export async function sources(extended=false){
  const {receipt}=await detached('term-inquiry');
  const graph=hash(JSON.stringify(receipt));
  verifyPricing(receipt);
  const files=new Map([[entry,read(entry)],[channel,read(channel)]]);
  for(const [path,part] of Object.entries(receipt)){
    const full='src/'+path;
    let source=read(full);
    if(part.parts){
      assert.equal(hash(source),part.from);
      const lines=source.split('\n');
      source=part.parts.map(([a,b])=>lines.slice(a-1,b).join('\n')).join('\n');
    }
    assert.equal(hash(source),part.hash,path);
    files.set(full,source);
  }
  if(extended)for(const stem of extra){
    const path='src/gsa/knowledge/common/'+stem+'.mjs';
    assert(!files.has(path));files.set(path,read(path));
  }
  for(const [path,src]of files){
    if(path!==entry)checkSource(path,src);
    for(const m of src.matchAll(/\b(?:import|export)(?!\s+type\b)[^;]*?\bfrom\s*['"]([^'"]+)['"]/g)){
      if(path===entry&&['node:fs','node:crypto','node:readline'].includes(m[1]))continue;
      assert(m[1].startsWith('.'),m[1]);
      const dep=slash(relative('.',resolve(dirname(path),m[1])));
      assert(files.has(dep),dep);
    }
  }
  return {files,graph,receipt};
}

export function inspect(dir,listing){
  assert(!lstatSync(dir).isSymbolicLink());
  const tree=readdirSync(dir,{recursive:true,withFileTypes:true});
  assert(tree.every(e=>!e.isSymbolicLink()&&(e.isFile()||e.isDirectory())));
  const actual=tree.filter(e=>e.isFile()).map(e=>{
    const p=resolve(e.parentPath,e.name);
    return [slash(relative(dir,p)),hash(readFileSync(p))];
  }).sort();
  assert.deepEqual(actual,listing);
}
// Never expose a directory before the last dependency has been verified.
// Concurrent examiners may build the same seal. Only discard files this
// invocation created in its private directory, after a peer wins.
export function publishRoom(root,dir,files,listing){
  assert.equal(dirname(dir),root);
  assert.equal(realpathSync(root),root);
  assert.equal(dir,resolve(root,hash(JSON.stringify(listing))));
  if(!existsSync(dir)){
    const stage=mkdtempSync(resolve(root,'.incoming-'));
    assert.equal(dirname(stage),root);
    assert.equal(realpathSync(stage),stage);
    const paths=[],folders=new Set();
    for(const [p,v]of files){
      const out=resolve(stage,p);
      assert(out.startsWith(stage+sep));
      for(let d=dirname(out);d!==stage;d=dirname(d))folders.add(d);
      mkdirSync(dirname(out),{recursive:true});
      writeFileSync(out,v,{flag:'wx'});
      paths.push(out);
    }
    inspect(stage,listing);
    // Windows can hold a transient handle to a newly verified file.
    // Retry only the atomic rename, never an overwrite or a partial copy.
    try{
      for(let n=0;;n++){
        try{renameSync(stage,dir);break}
        catch(error){
          if(existsSync(dir)||!['EPERM','EBUSY'].includes(error.code)||n>=4)throw error;
          Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,25*2**n);
          inspect(stage,listing);
        }
      }
    }
    catch(error){
      if(!existsSync(dir))throw error;
      inspect(dir,listing);
      assert.equal(realpathSync(stage),stage);
      for(const out of paths)unlinkSync(out);
      for(const d of [...folders].sort((a,b)=>b.length-a.length))rmdirSync(d);
      rmdirSync(stage);
    }
  }
  inspect(dir,listing);
}
export async function isolate(extended=false){
  const start=performance.now(),{files,graph,receipt}=await sources(extended);
  const listing=[...files].map(([p,v])=>[p,hash(v)]).sort();
  const seal=hash(JSON.stringify(listing));
  const root=resolve(realpathSync('../u-lab'),'distillation');
  mkdirSync(root,{recursive:true});
  assert(!lstatSync(root).isSymbolicLink());
  const dir=resolve(root,seal);
  const guard=resolve(root,'read-denied.mjs');
  const dummy="export const probe='harmless';\n";
  if(!existsSync(guard)){
    try{writeFileSync(guard,dummy,{flag:'wx'})}
    catch(error){if(error.code!=='EEXIST')throw error}
  }
  assert.equal(read(guard),dummy);
  publishRoom(root,dir,files,listing);
  const bytes=[...files.values()].reduce((s,v)=>s+Buffer.byteLength(v),0);
  return {dir,entry,manifest:{seal,listing,graph,receipt,bytes},ms:performance.now()-start};
}
export async function start(bundle,course){
  inspect(bundle.dir,bundle.manifest.listing);
  const payload={settings:policies.model};
  if(course&&Object.keys(course).length){
    assert.deepEqual(Object.keys(course).sort(),['controls','lessons']);
    payload.course=course;
  }
  return launch(bundle,payload);
}
