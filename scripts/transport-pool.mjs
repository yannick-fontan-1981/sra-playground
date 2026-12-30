import { Worker, parentPort, workerData } from 'node:worker_threads';
import { serveLanes } from '../src/gsa/transport/lane-worker.ts';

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
    collect: () => globalThis.gc?.(),
  });
  if (!workerData.profile) parentPort.on('message', handler);
  else {
    // The CPU and allocation profiles must describe the worker that owns
    // the search trees. The main thread only schedules their slices.
    const { Session } = await import('node:inspector/promises');
    const session = new Session();
    session.connect();
    const { cpu, heap } = workerData.profile;
    if (cpu) {
      await session.post('Profiler.enable');
      await session.post('Profiler.start');
    }
    if (heap) await session.post('HeapProfiler.startSampling');
    parentPort.on('message', async (message) => {
      if (!message.endProfile) return handler(message);
      const profiles = [];
      if (cpu) profiles.push([cpu, (await session.post('Profiler.stop')).profile]);
      if (heap) profiles.push([heap, (await session.post('HeapProfiler.stopSampling')).profile]);
      session.disconnect();
      parentPort.postMessage({ profiles });
      parentPort.close();
    });
  }
}
export function thread(index, profile, onProfiles) {
  const worker = new Worker(new URL(import.meta.url), {
    name: 'transport-' + index,
    workerData: { transport: true, profile },
    // Node's test runner also supplies main-process-only flags.
    execArgv: [],
  });
  let stopped = false,
    flushed = false,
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
  worker.on('message', (data) => (data.profiles ? finish(null, data.profiles) : port.onmessage?.({ data })));
  worker.on('error', (error) => port.onerror?.({ message: error.stack ?? error.message }));
  worker.on('exit', (code) => {
    finish(Error('Worker exited without flushing profiles'));
    if (!stopped) port.onerror?.({ message: 'Unexpected transport worker exit ' + code });
  });
  return port;
}
