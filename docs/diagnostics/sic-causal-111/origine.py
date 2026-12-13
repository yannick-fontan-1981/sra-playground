"""Trace shared declarations and imports. This is static provenance, not proof of execution."""
import re,csv
from pathlib import Path
from collections import defaultdict
from bilan import emit,here
def declarations():
    files=defaultdict(list); symbols=defaultdict(set)
    for p in Path('src/sic').glob('*.ts'):
        s=p.read_text(encoding='utf8')
        for m in re.finditer(r"""export\s+const\s+\w+\s*=\s*['"](sic_\w+)['"]""",s):
            files[m[1]].append(p.as_posix())
        for m in re.finditer(r"""import\s*\{([^}]+)\}\s*from\s*['"](.+?)['"]""",s):
            for x in m[1].split(','):
                x=x.strip()
                if x and not x.startswith('type '):
                    symbols[p.as_posix()].add(m[2]+':'+x.split(' as ')[0])
    return files,symbols
if __name__=='__main__':
    f,s=declarations();out=[]
    for x in csv.DictReader((here/'controle-l1.csv').read_text('utf8').splitlines()):
        if x['statut']!='identique':continue
        a,b=f[x['premiere']],f[x['suivante']]
        shared=sorted(s[a[0]]&s[b[0]]) if len(a)==len(b)==1 and a!=b else []
        out.append(dict(jeu=x['jeu'],source=' '.join(a),autre=' '.join(b),meme_fichier=int(bool(a) and a==b and len(a)==1),imports_communs=' '.join(shared)))
    emit('provenance-familles.csv',out)
    print('Same file', [x['jeu'] for x in out if x['meme_fichier']])
    print('Unresolved', [x['jeu'] for x in out if not x['source'] or not x['autre']])
