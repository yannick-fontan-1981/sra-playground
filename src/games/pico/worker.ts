import { preparePlayback, type Request, type Reply } from './planner.ts';

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  let reply: Reply;
  try {
    reply = await preparePlayback(data);
  } catch {
    reply = { status: 'failed' };
  }
  self.postMessage(reply);
};
