// Runs before every screen test: a clean page and a clean fake chat service.
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { fake } from './fakeChatService';

beforeEach(() => {
  fake.reset();
  window.location.hash = '';
  // jsdom (the pretend browser) has no layout, so it can't scroll.
  Element.prototype.scrollIntoView = () => {};
  // The one request the app makes by itself: "does this room still exist?"
  vi.stubGlobal('fetch', async () => new Response('{}', { status: fake.roomDeleted ? 410 : 200 }));
});

afterEach(() => {
  cleanup(); // take the app off the page
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
