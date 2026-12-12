"""Audit C9 receipts against C8 Chromium and compare all native budgets and prefixes.
python audit-c9-native.py C9_zip_dir C8_render_zip_dir [--partial] [--out PATH]
The C9 receipt directory also accepts a subdirectory 'reference' with the C8
run.jsonl files from the 15 native groups, named after the group. No approvals.
"""
import argparse, json, zipfile, runpy
from collections import Counter
from pathlib import Path

d = Path(__file__).parent
old = runpy.run_path(str(d/'audit-c6-native.py'))
source='8cb573a00d84ff78d026c197ac3d396958070533'
previous='84e5335d62363673d99ff2bf841f147b1d3ad16e'
renderer='b33f2c669287e643155cdbfa082fb233d9c54fec'
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('native',type=Path)
    p.add_argument('prior',type=Path)
    p.add_argument('--partial',action='store_true')
    p.add_argument('--out',type=Path)
    args=p.parse_args()
    base=old['baseline'](args.prior,previous,renderer)
    levels, changes=old['compare'](args.native,base,args.partial,source=source,
        focus_name='campagne-9-actions',prior_var='C9_PRIOR')
    ref=args.native/'reference'
    groups={}
    for archive in sorted(args.native.glob('reader-*.zip')):
        group=archive.stem.rsplit('-',1)[0].removeprefix('reader-')
        assert group not in groups
        groups[group]=archive.name
        if not ref.exists(): continue
        before=[json.loads(line) for line in (ref/(group+'.jsonl')).read_text().splitlines()]
        with zipfile.ZipFile(archive) as z:
            for a,b in zip(before,map(json.loads,z.open('run.jsonl')),strict=True):
                assert a['sourceSha']==previous and b['sourceSha']==source
                assert a['code']==b['code'] and a['actions']==b['actions']
                assert [x[:6] for x in a['effects']]==[x[:6] for x in b['effects']]
                for x,y in zip(a['levelStats'],b['levelStats'],strict=True):
                    for key in ('budget','prefixHash','actions','level'):
                        assert x[key]==y[key], (b['code'],y['level'],key)
    if not args.partial: assert len(groups)==15
    result=dict(source=source,groups=groups,reference=ref.exists(),levels=levels,review=changes)
    if args.out:args.out.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
    print(len(groups),len(levels),sum(row[2] for row in levels),sum(row[3] for row in levels),len(changes))
    print(Counter((x['game'],'white' if x['before'] else 'candidate') for x in changes))
