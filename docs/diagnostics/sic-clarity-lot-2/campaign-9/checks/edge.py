"""Compare the last two steps before the level transition, without certifying them."""
import gzip, json, sys
def read(nn):
 for r in map(json.loads,gzip.open(sys.argv[1])):
  if r.get('kind')=='action' and r['sequence'] in nn:yield r
  if r.get('sequence',0)>max(nn): break
def points(frame,k):
 return {(x+1,y+1) for y,row in enumerate(frame) for x,v in enumerate(row)if v==k}
out=[]
for r in read([24,25,26]):
 s=r['summary'];f=s['choice']['facts'];ink=f['display']['pieceInk'];a,b=[r[k]['frame'] for k in ('publicBefore','publicAfter')]
 dx,dy=[q-p for p,q in zip(f['from'],f['next'])]; marks={(x+1,y+1) for x,y in f['assignment']['sites']}
 before=points(a,ink)-marks;after=points(b,ink)
 projected={(x+dx,y+dy) for x,y in before}
 item=dict(n=r['sequence'],level=r['level'],source=r['sourceSha'],unseen=f['display']['unobservedSupportPixels'],marks=sorted(marks),beforeHash=r['decisionRef'][-16:],afterHash=s['reasoning']['evidenceRef'][-16:],frames=len(r['publicAfter']['frames']),vector=[dx,dy],completed=bool(s.get('completed')),newAdmissions=0)
 if not s.get('completed'):
  item.update(missing=sorted(projected-after),overlap=sorted(projected&marks))
 out.append(item)
print(json.dumps(out,indent=2))
