"""Analyst-only fixture reconstruction from the pinned development game, not solver input."""
import importlib.util, json, sys, types
from pathlib import Path

root = Path(__file__).parent
registry = types.ModuleType('custom_games.registry')
registry.CustomGameInfo = object
sys.modules['custom_games'] = types.ModuleType('custom_games')
sys.modules['custom_games.registry'] = registry
source = root / 'game-source/custom_games/engines/logic_circuit.py'
spec = importlib.util.spec_from_file_location('audit_logic_circuit', source)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
info = types.SimpleNamespace(levels=6,game_id='LOGI',title='LOGI',default_fps=8,family='logic_circuit')
engine = module.LogicCircuitEngine(info)
engine.levels_completed = 4
engine._begin_level(4)
level = engine._level
rows = []
for mask in [0,4,20,28,29,21]:
    engine._inputs = [(mask >> i) & 1 for i in range(5)]
    values,outputs = module._evaluate(level, engine._inputs)
    rows.append({'setting':mask,'inputBits':engine._inputs,'actualOutputs':outputs,'frame':engine._render_frame()})
solutions = module._solutions(level)
nonlinear = []
for mask in range(32):
    before=module._evaluate(level,[(mask>>i)&1 for i in range(5)])[1]
    toggled=mask^1
    after=module._evaluate(level,[(toggled>>i)&1 for i in range(5)])[1]
    nonlinear.append({'setting':mask,'toggle':0,'before':before,'after':after,'difference':tuple(a^b for a,b in zip(before,after))})
result = {'kind':'analyst_source_check_not_native_replay','sourceCommit':'6f7c4cda8648ab2e91ac9b6a4273764de80da0fc','level':level,'rows':rows,'solutions':solutions,'sourcePositions':engine._positions(),'toggle0DifferenceWitnesses':[nonlinear[0],nonlinear[16]],'configurationsEnumerated':32}
(root/'logi-l5-source-fixtures.json').write_text(json.dumps(result,separators=(',',':')))
print(json.dumps({k:v for k,v in result.items() if k!='rows'}))
print(json.dumps([{k:v for k,v in row.items() if k!='frame'} for row in rows]))
