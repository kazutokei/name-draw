import { render, screen } from '@testing-library/react';
import GuestApp from './pages/GuestApp';

test('renders guest profile setup by default', () => {
  render(<GuestApp />);
  const heading = screen.getByText(/Gift Exchange/i);
  expect(heading).toBeInTheDocument();
});
