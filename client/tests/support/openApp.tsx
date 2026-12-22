// Shortcuts for screen tests: open the app, or open it and walk into a new room.
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect } from 'vitest';
import App from '../../src/App';
import { ChatProvider } from '../../src/context/ChatContext';

export function openApp() {
  const user = userEvent.setup();
  render(
    <ChatProvider>
      <App />
    </ChatProvider>
  );
  return user;
}

/** The start screen and the chat are both always on the page; a CSS class hides one. */
export const startScreenIsHidden = () => document.querySelector('.overlay')!.classList.contains('hidden');

export async function openRoom() {
  const user = openApp();
  await user.click(await screen.findByRole('button', { name: 'Start New Secure Chat' }));
  const connect = await screen.findByRole('button', { name: 'Connect Securely' });
  await waitFor(() => expect((connect as HTMLButtonElement).disabled).toBe(false));
  await user.click(connect);
  await waitFor(() => expect(startScreenIsHidden()).toBe(true));
  return user;
}

export const messageBox = () => screen.getByPlaceholderText('Type a secure message...') as HTMLInputElement;
