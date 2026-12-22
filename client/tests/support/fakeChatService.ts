// A stand-in for @chat-e2ee/service, so screen tests need no server and no second person.
// vitest.config.ts swaps it in for the real one: the app imports '@chat-e2ee/service' as
// usual and gets this. It has the same functions the app uses, but a test decides what
// happens: fake.usersInRoom = 2, fake.someoneJoins(), fake.sendingFails = true.
// It copies what the real server does: you are in the list of people in the room, under your
// own id, and a message sent while nobody else is there is refused.

type Listener = (payload?: unknown) => void;

let listeners = new Map<string, Set<Listener>>();
let myId = '';

export const fake = {
  /** How many people the server says are in the room, you included. */
  usersInRoom: 1,
  /** true: sending a message fails, as when you are offline. */
  sendingFails: false,
  /** true: the server says this room was deleted (HTTP 410). */
  roomDeleted: false,
  /** Every message that really went out. */
  sent: [] as string[],
  /** Every room joined, in order. */
  joined: [] as { roomId: string; secret: string }[],
  /** Which calls were made: 'start', 'accept', 'reject', 'cancel', 'end'. */
  calls: [] as string[],

  /** Another person walks into the room you are in. */
  someoneJoins() {
    fake.usersInRoom = 2;
    fake.emit('on-alice-join');
  },
  /** The other person closes their window. */
  someoneLeaves() {
    fake.usersInRoom = 1;
    fake.emit('on-alice-disconnect');
  },

  /** Pretend the server told the app something, e.g. fake.emit('call-invite'). */
  emit(event: string, payload?: unknown) {
    listeners.get(event)?.forEach((listener) => listener(payload));
  },

  /** Back to the start. tests/support/setup.ts calls it before every test. */
  reset() {
    listeners = new Map();
    myId = '';
    fake.usersInRoom = 1;
    fake.sendingFails = false;
    fake.roomDeleted = false;
    fake.sent = [];
    fake.joined = [];
    fake.calls = [];
  },
};

export const createChatInstance = () => ({
  init: async () => {},
  getLink: async () => ({
    hash: 'room-1',
    secret: 'secret-1',
    link: '/#room=room-1&secret=secret-1',
    absoluteLink: 'http://localhost:5173/#room=room-1&secret=secret-1',
  }),
  setChannel: async (roomId: string, secret: string, userId: string) => {
    myId = userId;
    fake.joined.push({ roomId, secret });
  },
  on: (event: string, listener: Listener) => {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event)!.add(listener);
  },
  getUsersInChannel: async () => 
    Array.from({ length: fake.usersInRoom }, (_, i) => ({ uuid: i === 0 ? myId : `other-${i}` })),
  encrypt: ({ text }: { text: string }) => ({
    send: async () => {
      if (fake.sendingFails) throw new Error('You are offline');
      if (fake.usersInRoom < 2) throw new Error('No receiver is in the channel.');
      fake.sent.push(text);
    },
  }),
  delete: async () => {},
  startCall: async () => {
    fake.calls.push('start');
    return { state: 'new', on: () => {} };
  },
  acceptCall: async () => void fake.calls.push('accept'),
  rejectCall: async () => void fake.calls.push('reject'),
  cancelCall: async () => void fake.calls.push('cancel'),
  endCall: async () => void fake.calls.push('end'),
});

export const utils = { generateUUID: () => 'me-000001' };
