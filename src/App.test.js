import { render, screen } from '@testing-library/react';
import App from './App';
import { getGameResult, normalizeBoard } from './GameBoard';

test('renders the games landing page', () => {
  render(<App />);
  expect(screen.getByText(/great minds play/i)).toBeInTheDocument();
});

test('does not declare a draw before all nine squares are played', () => {
  expect(getGameResult(['X', 'O', null, null, null, null, null, null, null])).toBeNull();
});

test('normalizes a Firebase board to nine valid squares', () => {
  expect(normalizeBoard({ 0: 'X', 1: 'O' })).toEqual([
    'X', 'O', null,
    null, null, null,
    null, null, null,
  ]);
});
