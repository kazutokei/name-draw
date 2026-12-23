import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Swal from 'sweetalert2';
import App from './App';
import { showToast, clearToasts } from './services/alertService';

// No test may reach the real Supabase project
vi.mock('./services/supabaseClient', () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: { user: { id: 'user-1' } } }, error: null }),
    },
    rpc: async () => ({ data: null, error: null }),
  },
}));

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
});

afterEach(() => {
  act(() => clearToasts());
  Swal.close();
});

const saveProfile = () => localStorage.setItem('xmas_guest_profile', JSON.stringify({
  id: 'user-1', name: 'Ann', avatarId: 1, expiresAt: Date.now() + 100000,
}));

test('a new guest is asked to set up a profile, then reaches the home screen', async () => {
  render(<App />);
  userEvent.type(await screen.findByLabelText('Your name'), 'Ann');
  userEvent.click(screen.getByRole('button', { name: 'Continue' }));
  expect(await screen.findByText('Playing as Ann')).toBeInTheDocument();
});

test('a wrong room code shows an error and keeps the guest on the home screen', async () => {
  saveProfile();
  render(<App />);
  userEvent.type(await screen.findByLabelText('Room code'), 'ABC234');
  userEvent.click(screen.getByRole('button', { name: 'Join' }));
  expect(await screen.findByText('Room not found')).toBeInTheDocument();
  expect(localStorage.getItem('name_draw_room_id')).toBeNull();
});

test('the privacy page states the 60-day limit', () => {
  window.history.pushState({}, '', '/privacy');
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Privacy Policy' })).toBeInTheDocument();
  expect(screen.getByText('60 days')).toBeInTheDocument();
});

test('a player name containing HTML is shown as plain text', () => {
  window.history.pushState({}, '', '/privacy');
  render(<App />);
  const name = '<img src=x onerror=alert(1)>';
  act(() => {
    showToast(`${name} joined the room`, 'info');
  });
  const message = screen.getByText(`${name} joined the room`);
  expect(message).toBeInTheDocument();
  expect(message.querySelector('img')).toBeNull();
});

test('multiple rapid toasts stack up to 3 and can be dismissed', () => {
  window.history.pushState({}, '', '/privacy');
  render(<App />);
  act(() => {
    showToast('Alice joined the room', 'info');
    showToast('Bob joined the room', 'info');
    showToast('Cara joined the room', 'info');
    showToast('Dan joined the room', 'info');
  });

  expect(screen.queryByText('Alice joined the room')).toBeNull();
  expect(screen.getByText('Bob joined the room')).toBeInTheDocument();
  expect(screen.getByText('Cara joined the room')).toBeInTheDocument();
  expect(screen.getByText('Dan joined the room')).toBeInTheDocument();

  const dismissButtons = screen.getAllByRole('button', { name: 'Dismiss notification' });
  userEvent.click(dismissButtons[0]);
  expect(screen.queryByText('Bob joined the room')).toBeNull();
  expect(screen.getByText('Cara joined the room')).toBeInTheDocument();
});

test('chips can be changed with the arrow keys', async () => {
  saveProfile();
  render(<App />);
  const anytime = await screen.findByRole('radio', { name: 'Pick anytime' });
  anytime.focus();
  userEvent.keyboard('{arrowright}');
  const turns = screen.getByRole('radio', { name: 'Live turns' });
  expect(turns).toBeChecked();
  expect(turns).toHaveFocus();
});

test('Escape closes the profile menu and returns focus to its button', async () => {
  saveProfile();
  render(<App />);
  const button = await screen.findByRole('button', { name: 'Profile menu for Ann' });
  userEvent.click(button);
  expect(screen.getByText('Edit profile')).toBeInTheDocument();
  userEvent.keyboard('{esc}');
  expect(screen.queryByText('Edit profile')).toBeNull();
  expect(button).toHaveFocus();
});
