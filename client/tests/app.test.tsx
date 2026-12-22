// Screen tests: open the app in a pretend browser, use it like a person, check what shows.
import { act, screen, waitFor } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { fake } from './support/fakeChatService';
import { messageBox, openApp, openRoom, startScreenIsHidden } from './support/openApp';

describe('the start screen', () => {
  test('offers to start a chat or use an invite', async () => {
    openApp();
    expect(await screen.findByRole('button', { name: 'Start New Secure Chat' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Have an invite link?' })).toBeTruthy();
  });

  test('shows the invitation link for a new room', async () => {
    const user = openApp();
    await user.click(await screen.findByRole('button', { name: 'Start New Secure Chat' }));
    expect(await screen.findByDisplayValue(/#room=room-1&secret=secret-1/)).toBeTruthy();
  });

  test('joins the room in a pasted invite', async () => {
    const user = openApp();
    await user.click(await screen.findByRole('button', { name: 'Have an invite link?' }));
    await user.type(screen.getByPlaceholderText(/Paste the invite link/), 'http://localhost:5173/#room=abc&secret=xyz');
    await user.click(screen.getByRole('button', { name: 'Connect Securely' }));
    await waitFor(() => expect(startScreenIsHidden()).toBe(true));
    expect(fake.joined).toEqual([{ roomId: 'abc', secret: 'xyz' }]);
  });

  test('refuses text that is not an invite', async () => {
    const user = openApp();
    await user.click(await screen.findByRole('button', { name: 'Have an invite link?' }));
    await user.type(screen.getByPlaceholderText(/Paste the invite link/), 'hello');
    await user.click(screen.getByRole('button', { name: 'Connect Securely' }));
    expect(await screen.findByText('Please enter a valid invitation link.')).toBeTruthy();
    expect(fake.joined).toEqual([]);
  });
});

describe('the chat', () => {
  test('starts empty', async () => {
    await openRoom();
    expect(screen.getByText('No messages yet. Start the conversation!')).toBeTruthy();
  });

  test('sends a message, shows it and empties the box', async () => {
    fake.usersInRoom = 2;
    const user = await openRoom();
    await user.type(messageBox(), 'Hello Ama{Enter}');
    expect(await screen.findByText('Hello Ama')).toBeTruthy();
    expect(fake.sent).toEqual(['Hello Ama']);
    await waitFor(() => expect(messageBox().value).toBe(''));
  });

  test('shows a message from the other person', async () => {
    await openRoom();
    act(() => fake.emit('chat-message', { sender: 'ama-000002', message: 'Hi there' }));
    expect(screen.getByText('Hi there').closest('.message')!.classList.contains('received')).toBe(true);
  });

  test('says when the other person joins', async () => {
    await openRoom();
    act(() => fake.someoneJoins());
    expect(screen.getByText('Peer joined. Communication is encrypted.')).toBeTruthy();
  });
});

describe('calls', () => {
  test('an incoming call can be accepted', async () => {
    const user = await openRoom();
    act(() => fake.emit('call-invite'));
    expect(screen.getByText('Incoming Call...')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Accept' }));
    expect(fake.calls).toEqual(['accept']);
    expect(await screen.findByText('Connecting...', { selector: '#call-status' })).toBeTruthy();
  });
});
