import { serveLanes, type Dispatch } from './lane-worker.ts';
const receive = serveLanes((message) =>
  self.postMessage(message, { transfer: message.keys ? [message.keys.buffer] : [] }),
);
self.onmessage = (event: MessageEvent<Dispatch>) => receive(event.data);
