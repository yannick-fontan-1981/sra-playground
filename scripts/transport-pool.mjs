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
  parentPort.on('message', handler);
}
export function thread(index) {
  const worker = new Worker(new URL(import.meta.url), {
    name: 'transport-' + index,
    workerData: { transport: true },
    // Node's test runner also supplies main-process-only flags.
    execArgv: [],
  });
  let stopped = false;
  const port = {
    onmessage: null,
    onerror: null,
    postMessage(data) {
      worker.postMessage(data);
    },
    terminate() {
      stopped = true;
      return worker.terminate();
    },
  };
  worker.on('message', (data) => port.onmessage?.({ data }));
  worker.on('error', (error) => port.onerror?.({ message: error.stack ?? error.message }));
  worker.on('exit', (code) => {
    if (!stopped) port.onerror?.({ message: 'Unexpected transport worker exit ' + code });
  });
  return port;
}
