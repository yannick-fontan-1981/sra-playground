"""Independently locate the goal from the assigned cells, not the predicted intermediate pose."""
import json,re,sys,zipfile,pathlib
def verify(z):
    rows={(x['game'],x['n']):x for x in json.loads(z.read('fields.json'))}
    targets={}
    for line in z.open('run.jsonl.audit.jsonl'):
        row=json.loads(line)
        if row['kind']!='action':
            continue
        choice=row['summary'].get('choice') or {}
        if choice.get('criterion')!='preview-placement.move_preview_into_partition.v2':
            continue
        f=choice['facts']
        if f['predictedFits']:
            continue
        n=row['sequence']
        item=rows[(row['code'],n)]
        assert choice==row['decision']['resolutionEvidence']['choice']
        assert choice['capturedAt']['sequence']==n-1 and choice['capturedAt']['observationRef']==row['decisionRef']
        a,b=f['offset']
        cells=f['assignedCells']
        pitch=f['pitch']
        x=1+b+min(c[1] for c in cells)*pitch
        y=1+a+min(c[0] for c in cells)*pitch
        text=item['fields'][0]['options'][0]['text']
        assert 'assigned space at pixel (%d, %d)'%(x,y) in text
        assert f['input']=='ACTION'+str(row['command']['id'])
        assert str(f['stepsLeft'])+' input' in text
        targets[n]=[x,y,f['stepsLeft'],row['level']]
    for step,(x,y,remaining,level) in targets.items():
        if step+1 in targets and remaining>1:
            assert targets[step+1]==[x,y,remaining-1,level],step
    return targets
if __name__=='__main__':
    for file in pathlib.Path(sys.argv[1]).glob('*.zip'):
        z=zipfile.ZipFile(file)
        if 'KATA-browser.json' in z.namelist():
            out=verify(z)
            print('Validated assigned anchors',len(out))
            pathlib.Path(sys.argv[2],'KATA-goals.json').write_text(json.dumps(out,separators=(',',':')))
