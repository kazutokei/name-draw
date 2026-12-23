import { createRoomSync } from './roomSync';

const flush = async () => { for (let i = 0; i < 50; i++) await Promise.resolve(); };
const setup = (load) => {
  const cb = { onData: vi.fn(), onGone: vi.fn(), onError: vi.fn() };
  return { ...cb, s: createRoomSync({ load, ...cb }) };
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('a network error keeps the room and retries until it works', async () => {
  const load = vi.fn()
    .mockResolvedValueOnce({ error: new Error('offline') })
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValue({ room: 1 });
  const { s, onData, onGone, onError } = setup(load);
  s.sync(); await flush();
  expect(onError).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(2000); await flush();
  expect(onError).toHaveBeenCalledTimes(2);
  vi.advanceTimersByTime(4000); await flush();
  expect(onData).toHaveBeenCalledWith({ room: 1 });
  expect(onGone).not.toHaveBeenCalled();
});

test('a room that no longer exists is reported once', async () => {
  const load = vi.fn().mockResolvedValue({ gone: true });
  const { s, onGone, onData } = setup(load);
  s.sync(); await flush(); s.sync(); await flush();
  expect(onGone).toHaveBeenCalledTimes(1);
  expect(onData).not.toHaveBeenCalled();
  expect(load).toHaveBeenCalledTimes(1);
});

test('a read overtaken by a realtime event is discarded and repeated', async () => {
  let finish;
  const load = vi.fn()
    .mockResolvedValueOnce({ room: 'first' })
    .mockImplementationOnce(() => new Promise((r) => { finish = r; }))
    .mockResolvedValueOnce({ room: 'fresh' });
  const { s, onData } = setup(load);
  s.sync(); await flush();
  s.sync(); s.noteChange(); finish({ room: 'stale' }); await flush();
  expect(onData.mock.calls.map(([d]) => d.room)).toEqual(['first', 'fresh']);
});

test('a request that hangs times out and is retried', async () => {
  const load = vi.fn()
    .mockImplementationOnce(() => new Promise(() => {}))
    .mockResolvedValue({ room: 1 });
  const { s, onData, onError } = setup(load);
  s.sync(); await flush();
  vi.advanceTimersByTime(10000); await flush();
  expect(onError).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(2000); await flush();
  expect(onData).toHaveBeenCalledTimes(1);
});

test('nothing happens after stop', async () => {
  const load = vi.fn().mockResolvedValue({ error: new Error('offline') });
  const { s, onError } = setup(load);
  s.sync(); await flush(); s.stop();
  vi.advanceTimersByTime(60000); await flush();
  expect(load).toHaveBeenCalledTimes(1);
  expect(onError).toHaveBeenCalledTimes(1);
});
