"""Rejouer les sondes et les tests ciblés dans un export Git isolé."""
from pathlib import Path
import subprocess,tempfile,zipfile,sys,re
here=Path(__file__).resolve().parent
root=here.parents[3]
sha='5bbf04f17d0d2889691533cab76d7e218460b621'
suite="""experiment-grammar sic-conditional-choice sic-contact-frontier sic-contact-preparation sic-contact-transfer sic-cue-competing-route sic-shared-arrival-timing sic-ordered-feedback-transfer sic-composition-trials sic-control-effect sic-relay-mismatch sic-cursor-role-memory sic-rewrite-composition sic-role-composition sic-field-composition sic-contact-prefix-causality sic-observed-group-effects sic-configurable-transfers sic-crossing-row-transfer sic-observed-actor-composition sic-marked-compartment-flow sic-nested-passage sic-actor-revision-recovery-evidence sic-relay-transport sic-transport-landing sic-phased-support sic-binary-field-effects sic-operand-composition sic-guarded-ferry sic-pursuit-composition sic-public-input-exploration sic-periodic-relay-dependency sic-marked-control-state sic-delivery-passage sic-linked-displays-transfer sic-directional-reception-transfer sic-reversible-exploration sic-verified-walking-series sic-cavity-animation sic-choice-input-rationale""".split()
with tempfile.TemporaryDirectory() as tmp:
    base=Path(tmp)
    archive=base/'source.zip'
    subprocess.run(['git','archive','--format=zip','-o',str(archive),sha,
        'src','tests','scripts','package.json','experiments/sinking-star-*/src/*',
        'reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6'],cwd=root,check=True)
    with zipfile.ZipFile(archive) as z:z.extractall(base)
    receipts=subprocess.check_output(['node',str(here/'sondes.mjs'),str(base)],cwd=base).decode()
    assert receipts.splitlines()==(here/'sondes.txt').read_text(encoding='utf-8-sig').splitlines()
    print(receipts)
    if '--court' not in sys.argv:
        tests=[]
        for names in [suite,['sic-value-information']]:
            log=subprocess.check_output(['node','--test','--test-concurrency=3','--test-reporter=tap',
                *['tests/'+n+'.test.ts' for n in names]],cwd=base).decode()
            tests.extend(l for l in log.splitlines() if re.match('^ok [0-9]+ - ',l))
        assert len(tests)==230
        assert sorted(tests)==sorted((here/'tests.txt').read_text(encoding='utf-8-sig').splitlines())
        print('230 tests réussis')
