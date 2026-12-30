import { Worker, parentPort, workerData } from 'node:worker_threads';
import { Session } from 'node:inspector/promises';
import { serveLanes } from '../src/gsa/transport/lane-worker.ts';

// worker_threads does not inherit --expose-gc through execArgv. A local
// inspector session can request a collection in precisely this isolate.
// No inspector endpoint is opened and no V8 flags are changed globally.
export async function collectHeap() {
  if (globalThis.gc) return globalThis.gc();
  const session = new Session();
  session.connect();
  try {
    await session.post('HeapProfiler.collectGarbage');
  } finally {
    session.disconnect();
  }
}

/** Native TS workers use the same structured-clone messages as web workers.
 * The measured heap is isolate-local. Process RSS includes sibling workers. */
if (parentPort && workerData?.transport) {
  const memory = () => {
    const { heapTotal, external } = process.memoryUsage();
    return heapTotal + external;
  };
  const initial = memory();
  const handler = serveLanes((r) => parentPort.postMessage(r, r.keys ? [r.keys.buffer] : []), {
    measured: () => Math.max(0, memory() - initial),
  });
  let finish;
  if (workerData.profile) {
    // The CPU and allocation profiles must describe the worker that owns
    // the search trees. The main thread only schedules their slices.
    const session = new Session();
    session.connect();
    const { cpu, heap, fuse } = workerData.profile;
    if (cpu) {
      await session.post('Profiler.enable');
      await session.post('Profiler.start');
    }
    if (heap || fuse) await session.post('HeapProfiler.startSampling');
    finish = async () => {
      const profiles = [];
      if (cpu) profiles.push([cpu, (await session.post('Profiler.stop')).profile]);
      if (heap || fuse) {
        const { profile } = await session.post('HeapProfiler.stopSampling');
        if (heap) profiles.push([heap, profile]);
        if (fuse) profiles.push([fuse, profile, 'fuse']);
      }
      session.disconnect();
      parentPort.postMessage({ profiles });
      parentPort.close();
    };
  }
  // Resume the suspended lane only after the requested collection, so
  // the very next sample reflects the released memory.
  let pending = Promise.resolve();
  parentPort.on('message', (message) => {
    pending = pending.then(async () => {
      if (message.endProfile) return finish?.();
      if (message.collect) await collectHeap();
      handler(message);
    });
  });
}
export function thread(index, profile, onProfiles, withheldLane) {
  const worker = new Worker(new URL(import.meta.url), {
    name: 'transport-' + index,
    workerData: { transport: true, profile },
    // Node's test runner also supplies main-process-only flags.
    execArgv: [],
  });
  let stopped = false,
    flushed = false,
    withheld,
    watchdog;
  const finish = (err, profiles) => {
    if (!profile || flushed) return;
    flushed = true;
    clearTimeout(watchdog);
    onProfiles(err, profiles);
  };
  const port = {
    onmessage: null,
    onerror: null,
    postMessage(data) {
      // Fault injection for the command-line shutdown test. Other sessions
      // on this thread still deliver their normal progress and replies.
      if (withheldLane && data.job?.engine === withheldLane) withheld = data.id;
      worker.postMessage(data);
    },
    terminate() {
      stopped = true;
      if (!profile || flushed) return worker.terminate();
      watchdog = setTimeout(() => {
        finish(Error('Timed out flushing worker profiles'));
        worker.terminate();
      }, 5000);
      worker.postMessage({ endProfile: true });
    },
  };
  worker.on('message', (data) => {
    if (data.profiles) return finish(null, data.profiles);
    if (data.outcome && data.id === withheld) return;
    port.onmessage?.({ data });
  });
  worker.on('error', (error) => port.onerror?.({ message: error.stack ?? error.message }));
  worker.on('exit', (code) => {
    finish(Error('Worker exited without flushing profiles'));
    if (!stopped) port.onerror?.({ message: 'Unexpected transport worker exit ' + code });
  });
  return port;
}
