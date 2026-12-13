import subprocess, os, pathlib, sys, json, concurrent.futures
root=pathlib.Path(__file__).resolve().parent
sets={'pilote':'LOGI AMZE ONDE CONN RECR GORI CATL STCK VALV HANO FITE DICO SYME SKBN RLAI','reserve':'RSRV TICT GARE POLA SEQN MEMO'}
def run(job):
    game,arm=job
    out=pathlib.Path(game+'-'+arm+'.jsonl')
    if out.exists(): raise FileExistsError(out)
    env=dict(os.environ,RETIRE=arm,SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json')
    subprocess.run(['node','--import',(root/'intervention.mjs').as_uri(),'scripts/check-sic-chronological.mjs',game,'auto',str(out),'1','sic'],env=env,check=True,stdout=subprocess.DEVNULL)
    row=json.loads(out.read_text())
    print(game,arm,row.get('levels'),row.get('actions'),row.get('reason'),row.get('message'),flush=True)
if __name__=='__main__':
    games=sets.get(sys.argv[1],sys.argv[1]).split()
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        list(pool.map(run, [(g,m) for g in games for m in (sys.argv[2:] or ['non','oui'])]))
