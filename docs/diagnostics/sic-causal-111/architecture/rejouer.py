"""Relecture hors ligne de deux lecteurs BCA avec le catalogue et review de RS-05I."""
import io, subprocess, tempfile, zipfile, json, sys
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parents[3]
base = 'docs/diagnostics/sic-bca-experiment'
rs = 'docs/diagnostics/sic-raisonnement-symbolique/rs04'
sic = '5bbf04f17d0d2889691533cab76d7e218460b621'
access = '9866a440b9a5bc0499e648e6e5451db8722966f2'

def unpack(tmp, rev, paths):
    tree = subprocess.check_output(['git','archive','--format=zip',rev,*paths],cwd=root)
    with zipfile.ZipFile(io.BytesIO(tree)) as z:
        z.extractall(tmp)

with tempfile.TemporaryDirectory() as t:
    for tag,rev,reader in [('veille',sic,'veille'), ('acces',access,'acces')]:
        paths = [base+'/BCA-02/recus',base+'/BCA-02b/*.mjs',base+'/BCA-02c/*.mjs',
                 base+'/BCA-02d/'+reader+'.mjs','src/sic/expected-coherence.ts','src/logos-engine','package.json']
        if rev == sic:
            paths += ['src/sic/inner-voice-common.ts', rs+'/supposer.mjs',rs+'/catalogue.json']
        unpack(Path(t)/tag,rev,paths)
    unpack(Path(t)/'k','d58d99b258eae40699a07098cdefe6d73e3eafa8',
        ['package.json',*[f'src/sic/{name}.ts' for name in ('relation-hypotheses','selective-dependence',
             'coherence-probe','inner-voice-common')]])
    raw = subprocess.check_output(['node', str(here/'liaison.mjs'),t],cwd=t)
    report = json.loads(raw)
    print(report['synthese'])
    f = here/'recus.json'
    if '--ecrire' in sys.argv:
        f.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8',newline='\n')
    else:
        assert report == json.loads(f.read_text(encoding='utf8'))
        print('Relecture identique')
