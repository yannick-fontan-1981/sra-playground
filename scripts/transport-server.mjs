import { loadEnv } from 'vite';
import { execFile } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, isAbsolute } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const loopback = new Set(['::1', '127.0.0.1', '::ffff:127.0.0.1']);

// Development only. Neither an executable path nor flags come from the request.
export function transportServer() {
  let busy = false;
  return {
    name: 'sra-local-transport',
    configureServer(server) {
      const executable = loadEnv(server.config.mode, server.config.envDir, 'SRA_').SRA_SOKSOLV;
      server.middlewares.use('/__sra/transport', async (req, res) => {
        const fail = (status) => {
          res.statusCode = status;
          res.end();
        };
        const host = req.headers.host;
        if (!executable || !isAbsolute(executable)) return fail(404);
        if (
          !loopback.has(req.socket.remoteAddress) ||
          !/^(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(host) ||
          req.headers.origin !== 'http://' + host ||
          req.method !== 'POST'
        )
          return fail(403);
        if (busy) return fail(429);
        busy = true;
        let dir;
        try {
          let board = '';
          for await (const chunk of req) {
            board += chunk;
            if (board.length > 4160) return fail(413);
          }
          const lines = board.split('\n');
          const count = (re) => (board.match(re) ?? []).length;
          if (
            lines.length < 3 ||
            lines.length > 64 ||
            lines.some((row) => row.length !== lines[0].length || !/^#[ #@+*$.]{1,62}#$/.test(row)) ||
            !/^#+$/.test(lines[0] + lines.at(-1)) ||
            count(/[@+]/g) !== 1 ||
            count(/[$*]/g) !== count(/[.*+]/g) ||
            !count(/[$*]/g)
          )
            return fail(400);
          dir = await mkdtemp(join(tmpdir(), 'sra-transport-'));
          const file = join(dir, 'observed.xsb');
          await writeFile(file, board + '\n');
          const { stdout } = await run(executable, ['-t', '6', '-mem', '1024', '-procs', '4', file, '1'], {
            cwd: dir,
            timeout: 8000,
            windowsHide: true,
            maxBuffer: 2 ** 20,
          });
          const { solved, solution, strategy } = JSON.parse(stdout);
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(solved ? { solution, strategy } : {}));
        } catch {
          fail(503);
        } finally {
          busy = false;
          if (dir) await rm(dir, { recursive: true, force: true }).catch(() => {});
        }
      });
    },
  };
}
