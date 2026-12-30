import { revivingTransportService } from './revive-transport.ts';
import type { Command } from './search-coordinator.ts';
import type { PushJob } from './parallel-transport.ts';
import type { Push } from './push-portfolio.ts';

const advance = revivingTransportService();
self.onmessage = (event: MessageEvent<Command<PushJob, Push>>) => {
  advance(event.data).then(
    (reply) => self.postMessage(reply),
    (error) =>
      setTimeout(() => {
        throw error;
      }, 0),
  );
};
