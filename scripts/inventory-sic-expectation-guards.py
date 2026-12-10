#!/usr/bin/env python3
"""Read-only inventory from receipt-bound campaign artifacts. Standard library only."""
from pathlib import Path
import json,gzip,zipfile,hashlib,collections,time,argparse
parser=argparse.ArgumentParser(description='Inventory retained native targets before composing expectation clauses; never qualify from field presence alone.')
parser.add_argument('--archives',type=Path,required=True)
parser.add_argument('--extracted',type=Path,required=True)
parser.add_argument('--output',type=Path,required=True)
args=parser.parse_args();out=args.output;out.mkdir(parents=True,exist_ok=True)
index_path=args.extracted/'all-games-index.json';index=json.loads(index_path.read_text());source_sha=index['sourceSha'];requests=collections.defaultdict(list);recoveries=[]
for item in index['perGame'].values():
 path=args.extracted/item['index']['path']
 assert hashlib.sha256(path.read_bytes()).hexdigest()==item['index']['sha256']
 for line in gzip.open(path,'rt'):
  row=json.loads(line);assert row['sourceSha']==source_sha;choice=row.get('choice')or{};expected=(row.get('summary')or{}).get('reasoning',{}).get('expected') if row['kind']=='action' else choice.get('expected')
  if expected:continue
  if row['kind']=='recovery':recoveries.append({k:row.get(k)for k in ['game','sequence','level','family','criterion','locations']});continue
  requests[row['locations']['executed']['artifact']].append(row)
def structure(value):
 if value is None:return 'null'
 if isinstance(value,dict):return {'object':sorted(value)}
 if isinstance(value,list):return {'array':len(value),'items':structure(value[0])if value else'empty'}
 return type(value).__name__
keywords={'expected','expected_after','after','forecast','prediction','predicted','projected','to','landing','destination','target','goal','next'}
def projections(value,path='',depth=0):
 found=[]
 if depth>3 or not isinstance(value,dict):return found
 for key,v in value.items():
  if key in ['resolutionExplanation','composition_target_tree','bundle_template','sicSituationCard','sicLocalDecision','question','compositions','explanation','reasoning']:continue
  target=path+'.'+key if path else key
  if key in keywords and v is not None:found.append({'path':target,'structure':structure(v)})
  if isinstance(v,dict):found+=projections(v,target,depth+1)
 return found[:70]
families={};operations=[];archives={};started=time.time()
for artifact,rows in sorted(requests.items()):
 archive=args.archives/(artifact+'.zip');expected_sha=rows[0]['locations']['executed']['artifactSha256'];sha=hashlib.sha256()
 with archive.open('rb')as stream:
  for block in iter(lambda:stream.read(1024*1024),b''):sha.update(block)
 assert sha.hexdigest()==expected_sha,(artifact,'archive receipt mismatch')
 archives[artifact]={'sha256':expected_sha,'bytes':archive.stat().st_size}
 with zipfile.ZipFile(archive)as z:
  name=next(n for n in z.namelist()if n.endswith('candidate.jsonl.audit-events.jsonl'))
  with z.open(name)as f:
   for row in sorted(rows,key=lambda x:x['locations']['executed']['offset']):
    loc=row['locations']['executed'];f.seek(loc['offset']);raw=f.read(loc['bytes']);assert hashlib.sha256(raw).hexdigest()==loc['sha256'];e=json.loads(raw);assert e['sourceSha']==source_sha
    family=row.get('family')or'<missing>';p=(e.get('availableDecision')or{}).get('proposal')or{};i=e['decision'].get('nextIndex')or 0;steps=p.get('steps')or[];step=steps[i]if len(steps)>i else{}
    expected=step.get('expected_after');status='absent' if 'expected_after' not in step else 'null' if expected is None else 'structured' if isinstance(expected,(dict,list))else'scalar'
    guard=e['decision'].get('guard')or'<none>';guard=guard if isinstance(guard,str)else json.dumps(guard,sort_keys=True)
    g=families.setdefault(family,{'operations':0,'expectedAfter':collections.Counter(),'beforeGuards':collections.Counter(),'criteria':collections.Counter(),'stepFields':collections.Counter(),'forecastPaths':collections.Counter(),'samples':{},'returnChecks':collections.Counter(),'epistemicFlags':collections.Counter(),'sourceKinds':{}})
    g['operations']+=1;g['expectedAfter'][status]+=1;g['beforeGuards'][guard]+=1;g['criteria'][row.get('criterion')or'<missing>']+=1;g['stepFields'].update(step.keys())
    targets=projections(p);g['forecastPaths'].update(t['path']for t in targets)
    facts=(row.get('choice')or{}).get('facts')or{}
    check=(row.get('summary')or{}).get('check')or{};g['returnChecks'][(check.get('reason')or'<missing>')+'/'+str(check.get('matched'))]+=1
    for key in ['known','measured','verified','predicted','unknown','knownInteraction','confirmed']:
     value=facts.get(key)
     if isinstance(value,bool):g['epistemicFlags'][key+'/'+str(value)]+=1
    for key in ['phase','kind','intent','mode']:
     value=facts.get(key)
     if isinstance(value,str):g['sourceKinds'].setdefault(key,collections.Counter())[value]+=1
    case=guard+'/'+status+'/'+str(row.get('criterion'))
    if case not in g['samples']:
     g['samples'][case]={'game':row['game'],'action':row['sequence'],'level':row['level'],'criterion':row.get('criterion'),'beforeGuard':guard,'expectedAfterStatus':status,'expectedAfter':expected if len(json.dumps(expected))<1800 else structure(expected),'nativeTargets':targets,'factFields':sorted(facts),'epistemicFacts':{k:v for k,v in facts.items()if k in ['known','measured','verified','predicted','confirmed','unknown','unmeasured','recalled','solidVerified','probe','phase','mode','intent','knownInteraction','prediction','next','expected'] and len(json.dumps(v))<400},'receipt':loc}
    operations.append({'game':row['game'],'action':row['sequence'],'family':family,'criterion':row.get('criterion'),'beforeGuard':guard,'expectedAfterStatus':status})
 print(json.dumps({'artifact':artifact,'operations':len(rows),'elapsedSec':round(time.time()-started,1)}),flush=True)
for g in families.values():
 for key in ['expectedAfter','beforeGuards','criteria','stepFields','forecastPaths','returnChecks','epistemicFlags']:g[key]=dict(g[key])
 g['sourceKinds']={k:dict(v)for k,v in g['sourceKinds'].items()}
result={'schema':'sic.native-expectation-inventory.v1','sourceSha':source_sha,'sourceIndex':{'sha256':hashlib.sha256(index_path.read_bytes()).hexdigest(),'games':len(index['perGame'])},'archives':archives,'actionsWithoutComposedExpectation':len(operations),'recoveriesWithoutComposedExpectation':len(recoveries),'families':families,'recoveries':recoveries}
(out/'native-expectation-guard-inventory.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
with gzip.open(out/'native-expectation-operations.json.gz','wt')as f:json.dump(operations,f)
print(json.dumps({'done':True,'actions':len(operations),'families':len(families),'seconds':round(time.time()-started,1)}),flush=True)
