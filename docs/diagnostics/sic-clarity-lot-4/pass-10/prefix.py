"""Compare WA30 P9 (successful ZIP) with a stopped P10 ZIP, chronologically."""
from zipfile import ZipFile
from pathlib import Path
import sys,json,gzip,hashlib
a,b=map(ZipFile,map(Path,sys.argv[1:]))
def moves(z):
 for line in z.open('candidate.jsonl.audit.jsonl'):
  r=json.loads(line)
  if r['kind']=='action':yield [r['sequence'],r['command'],r['publicBefore']['frame'],r['publicAfter']['frame']]
def h(row):
 return json.dumps(row,separators=(',',':')).encode()+b'\n'
digest=hashlib.sha256()
n=0
for old,new in zip(moves(a),moves(b)):
 assert old==new,(n+1,new[0])
 n+=1;digest.update(h(new))
status=json.loads(b.read('candidate.jsonl'));level=status['levelStats'][-1]
assert status['code']=='WA30' and status['reason']=='level_wall_time_budget' and n==status['actions']
assert level['level']==9 and level['budget']['activeTimeMs']==51000
print(json.dumps(dict(reason=status['reason'],completedLevels=status['levels'],level=level['level'],actions=status['actions'],levelActions=level['actions'],ms=level.get('ms'),activeMs=level.get('activeMs'),capMs=level['budget']['activeTimeMs'],matchingBeforeAfter=n,publicPrefixHash=digest.hexdigest(),includedInQualification=False)))
