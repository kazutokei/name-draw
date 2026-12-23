// Keeps the room on screen in step with the database.
//
// Realtime events are not replayed after a dropped connection, so the room is
// also re-read on every (re)subscribe, when the tab wakes, and on a slow timer.
// A failed read is retried and never treated as "the room is gone".

const withTimeout = (promise, ms) => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

/**
 * load() resolves to { error } | { gone: true } | { room, participants }.
 */
export const createRoomSync = ({
  load,
  onData,
  onGone,
  onError,
  retryMs = 2000,
  maxRetryMs = 15000,
  timeoutMs = 10000,
}) => {
  let stopped = false;
  let running = false;
  let again = false;
  let hasData = false;
  let failures = 0;
  let retryTimer = null;

  const sync = async () => {
    if (stopped) return;
    if (running) {
      again = true;
      return;
    }
    running = true;
    clearTimeout(retryTimer);

    let result;
    try {
      result = await withTimeout(load(), timeoutMs);
    } catch (error) {
      result = { error };
    }
    running = false;
    if (stopped) return;

    if (result.error) {
      again = false;
      failures += 1;
      onError(result.error);
      retryTimer = setTimeout(sync, Math.min(retryMs * 2 ** (failures - 1), maxRetryMs));
      return;
    }
    failures = 0;

    if (result.gone) {
      stopped = true;
      onGone();
      return;
    }

    // Something changed while this read was in flight, so it may already be out
    // of date. Read again, and only show this one if there is nothing on screen.
    const stale = again;
    again = false;
    if (!stale || !hasData) {
      hasData = true;
      onData(result);
    }
    if (stale) sync();
  };

  return {
    sync,
    // Call when a realtime event arrives, so an older in-flight read can't undo it.
    noteChange: () => { if (running) again = true; },
    stop: () => {
      stopped = true;
      clearTimeout(retryTimer);
    },
  };
};
