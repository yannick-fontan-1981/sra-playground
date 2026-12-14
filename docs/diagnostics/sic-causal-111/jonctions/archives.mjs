import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
const frozen='c9afb673b:docs/diagnostics/sic-causal-111/';
export const {replay}=JSON.parse(gunzipSync(execFileSync('git',['show',frozen+'preuves.json.gz'],{maxBuffer:30e6})));
export const batches=execFileSync('python',['-c',`import io,subprocess,zipfile
z=zipfile.ZipFile(io.BytesIO(subprocess.check_output(['git','show','${frozen}lots-353.zip'])))
for f in sorted(z.namelist()):
 if f.endswith('strict.jsonl'):print(z.read(f).decode().strip())`],{maxBuffer:40e6,encoding:'utf8'}).trim().split(/\r?\n/).map(s=>JSON.parse(s));
