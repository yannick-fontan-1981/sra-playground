"""Line protocol. Load only G50T at L1. Public commands and observations only."""
import hashlib, json, pathlib, shutil, sys, tempfile, zipfile
source=pathlib.Path(__file__).resolve().parents[2]/'public/python'
with tempfile.TemporaryDirectory() as tmp:
 for name in ['official-games.zip','custom-games.zip']:
  with zipfile.ZipFile(source/name) as z:z.extractall(tmp)
 for name in ['official_adapter.py','game_bridge.py','custom_level_navigation.py']:
  shutil.copy(source/name,tmp)
 sys.path.insert(0,tmp)
 from game_bridge import dispatch
 from official_adapter import create_official
 for line in sys.stdin:
  req=json.loads(line)
  if 'prefix' in req:
   game=create_official('G50T')
   obs=game.public_state()
   if obs['level']!=1:raise ValueError('L1 required')
   for cmd,h in req['prefix']:
    obs=game.action(cmd)
    if hashlib.sha256(bytes(sum(obs['frame'],[]))).hexdigest()!=h:raise ValueError('public prefix mismatch')
   print(json.dumps(obs),flush=True)
  elif 'step' in req:
   print(json.dumps(game.action(req['step'])),flush=True)
  else:
   if req!={'type':'load','code':'G50T','level':1} and req['type'] not in ('action','reset','undo'):raise ValueError(req)
   print(dispatch(line),flush=True)
