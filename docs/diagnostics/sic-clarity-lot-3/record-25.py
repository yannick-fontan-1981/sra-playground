"""Save the verified output as Git objects in this repository, without moving any branch."""
import json, subprocess, sys, os
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
here=Path(__file__).parent
names=['series-25-'+label+'.json' for label in (
 ['review','panel-review','field-comparison'] if sys.argv[1]=='review' else
 ['coverage','pieces','shared','witnesses','reading','continuity','results','signatures','validation','display','execution'])]
paths=[here/n for n in names]
if sys.argv[1]=='review': paths.append(Path('src/sic/exact-field-reviews.json'))
else: paths.append(here/'SCORES.md')
def store(p):
 data=p.read_text()
 repo=os.environ['GITHUB_REPOSITORY']
 expected=subprocess.check_output(['git','hash-object',p],text=True).strip()
 request=json.dumps({'content':data,'encoding':'utf-8'})
 response=subprocess.check_output(['gh','api','repos/'+repo+'/git/blobs','--input','-'],input=request,text=True)
 assert json.loads(response)['sha']==expected
 return str(p),expected
with ThreadPoolExecutor(3) as pool:
 for p,h in pool.map(store,paths):print('OBJECT25',p,h)
