import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

vi.mock('./services/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: { events: [] } }),
  },
}));

describe('application shell', () => {
  it('renders the Evently brand', () => {
    render(<App />);
    expect(screen.getByRole('link', { name: /evently/i })).toBeInTheDocument();
  });
});
