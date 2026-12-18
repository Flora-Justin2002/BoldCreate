// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import App from './App.jsx';
import { StoreProvider, useStore } from './store.jsx';

function Probe() {
  const { role } = useStore();
  const loc = useLocation();
  return <output data-testid="probe">{role}|{loc.pathname}</output>;
}

const renderAt = (path) => render(
  <MemoryRouter initialEntries={[path]}>
    <StoreProvider><App /><Probe /></StoreProvider>
  </MemoryRouter>
);

// jsdom has no SVG geometry; the dashboard charts need it
beforeEach(() => {
  localStorage.clear();
  window.SVGElement.prototype.getTotalLength = () => 0;
  window.SVGElement.prototype.getBBox = () => ({ x: 0, y: 0, width: 0, height: 0 });
});
afterEach(cleanup);

describe('login', () => {
  it('shows the sign in form at /login', () => {
    renderAt('/login');
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeTruthy();
    expect(screen.getByLabelText('Email')).toBeTruthy();
  });

  it('does not throw on an invalid stored role', () => {
    localStorage.setItem('sk2_role', '"Nobody"');
    renderAt('/');
    expect(screen.getByTestId('probe').textContent).toBe('Admin|/dashboard');
  });

  it('signs in as a store manager', () => {
    renderAt('/login');
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'sara.w@synckart.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByTestId('probe').textContent).toBe('Store Manager|/dashboard');
  });
});
