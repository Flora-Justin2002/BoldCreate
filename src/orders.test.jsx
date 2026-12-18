// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Orders from './pages/Orders.jsx';
import { StoreProvider } from './store.jsx';

const mk = (id, status, delivery) => ({
  id, customerId: 1, date: '2025-01-01T10:00:00Z', status, delivery, payment: 'Paid', paymentMethod: 'Card',
  total: 10, shipping: 0, tax: 0, driver: 'Marcus Lee', address: 'x', slotStart: '2025-01-02T10:00:00Z',
  items: [{ productId: 1, name: 'Item', qty: 1, price: 10 }],
});

const ORDERS = [
  mk('SK-1', 'Delivered', 'Delivered'),
  mk('SK-2', 'Processing', 'Pending'),
  mk('SK-3', 'Shipped', 'Packed'),
  mk('SK-4', 'Cancelled', 'Pending'),
];

const renderOrders = (orders = ORDERS) => {
  localStorage.setItem('sk2_orders', JSON.stringify(orders));
  return render(<MemoryRouter><StoreProvider><Orders mine /></StoreProvider></MemoryRouter>);
};

const dropdownEl = () => document.querySelector('[aria-label="Filter by delivery status"]');
const dropdown = () => dropdownEl().querySelector('input.e-dropdownlist').ej2_instances[0];
const choose = (value) => {
  act(() => { dropdown().showPopup(); });
  const item = [...document.querySelectorAll('.e-popup li.e-list-item')].find((li) => li.textContent === value);
  act(() => { fireEvent.click(item); });
};

beforeEach(() => {
  localStorage.clear();
  window.SVGElement.prototype.getTotalLength = () => 0;
  window.SVGElement.prototype.getBBox = () => ({ x: 0, y: 0, width: 0, height: 0 });
});
afterEach(() => {
  // Syncfusion's grid/dropdown destroy() removes nodes React has already detached on unmount
  try { cleanup(); } catch { document.body.innerHTML = ''; }
});

describe('orders delivery status filter', () => {
  it('defaults to All Orders and shows every order', () => {
    renderOrders();

    expect(dropdown().value).toBe('All Orders');
    expect(screen.getByText('4 orders')).toBeTruthy();
  });

  it('lists the statuses in order', () => {
    renderOrders();
    expect(dropdown().dataSource).toEqual(['All Orders', 'Pending', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled']);
  });

  it('filters by status', () => {
    renderOrders();
    choose('Cancelled');
    expect(screen.getByText('1 orders')).toBeTruthy();
    choose('Processing');
    expect(screen.getByText('2 orders')).toBeTruthy();
    choose('Pending');
    expect(screen.getByText('1 orders')).toBeTruthy();
  });

  it('shows a friendly message when nothing matches and keeps the dropdown', () => {
    renderOrders();
    choose('Out for Delivery');
    expect(screen.getByText('No matching orders')).toBeTruthy();
    expect(dropdownEl()).toBeTruthy();
  });

  it('keeps the "No orders yet" state when the customer has no orders', () => {
    renderOrders([]);
    expect(screen.getByText('No orders yet')).toBeTruthy();
  });
});
