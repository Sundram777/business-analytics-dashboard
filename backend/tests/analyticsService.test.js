import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAnalytics } from '../services/analyticsService.js';

const sale = (date, product, category, quantity, price, customer, orderId) => ({
  date: new Date(`${date}T00:00:00.000Z`),
  product,
  category,
  quantity,
  price,
  customer,
  orderId,
  revenue: quantity * price,
});

const fixture = [
  sale('2026-01-05', 'Widget', 'Hardware', 2, 10, 'Acme Corp', 'A'),
  sale('2026-01-06', '  widget  ', ' hardware ', 1, 10, ' acme   corp ', 'A'),
  sale('2026-01-07', 'Gadget', 'Hardware', 3, 5, 'Globex', 'B'),
  sale('2026-02-01', 'Gizmo', 'Office', 2, 10, 'Initech', 'C'),
  sale('2026-02-02', 'gizmo', ' office ', 2, 10, 'initech', 'C'),
  sale('2026-03-01', 'Thing', 'Office', 1, 20, 'Umbrella', 'D'),
];

test('calculates cent-rounded totals, distinct orders, quantities, and normalized groups', () => {
  // Hand calculation: 20 + 10 + 15 + 20 + 20 + 20 = $105; 2 + 1 + 3 + 2 + 2 + 1 = 11 units.
  // Distinct order IDs are A, B, C, D: $105 / 4 = $26.25.
  const analytics = buildAnalytics(fixture);

  assert.deepEqual(analytics.summary, {
    totalRevenue: 105,
    totalOrders: 4,
    lineItems: 6,
    totalProductsSold: 11,
    averageOrderValue: 26.25,
    bestSellingProduct: 'Gizmo',
  });
  assert.equal(analytics.revenueByProduct.find((item) => item.name === 'Widget').revenue, 30);
  assert.equal(analytics.revenueByCategory.find((item) => item.name === 'Hardware').revenue, 45);
  assert.equal(analytics.topCustomers.find((item) => item.name === 'Acme Corp').revenue, 30);
});

test('orders monthly revenue by UTC month and counts distinct monthly orders', () => {
  const { monthlyRevenue } = buildAnalytics(fixture);

  assert.deepEqual(monthlyRevenue, [
    { month: 'Jan 2026', revenue: 45, orders: 2 },
    { month: 'Feb 2026', revenue: 40, orders: 1 },
    { month: 'Mar 2026', revenue: 20, orders: 1 },
  ]);
});

test('uses revenue then alphabetical order as a deterministic best-seller tie-break', () => {
  const tiedSales = [
    sale('2026-01-01', 'Beta', 'Category', 2, 10, 'One', '1'),
    sale('2026-01-02', 'Alpha', 'Category', 2, 10, 'Two', '2'),
  ];

  assert.equal(buildAnalytics(tiedSales).summary.bestSellingProduct, 'Alpha');
});

test('treats each row as an order when OrderID is absent', () => {
  const noOrderId = fixture.slice(0, 2).map(({ orderId, ...row }) => row);
  const analytics = buildAnalytics(noOrderId);

  assert.equal(analytics.summary.lineItems, 2);
  assert.equal(analytics.summary.totalOrders, 2);
  assert.equal(analytics.summary.averageOrderValue, 15);
});

test('counts each blank OrderID as its own order when the column exists', () => {
  const blankOrderIds = [
    sale('2026-01-01', 'One', 'Category', 1, 10, 'Customer', ''),
    sale('2026-01-02', 'Two', 'Category', 1, 10, 'Customer', ''),
    sale('2026-01-03', 'Three', 'Category', 1, 10, 'Customer', ''),
  ];

  assert.equal(buildAnalytics(blankOrderIds).summary.totalOrders, 3);
});

test('counts distinct orders inside each grouped result', () => {
  const groupedOrders = [
    sale('2026-01-01', 'Widget', 'Hardware', 1, 10, 'Acme', '1'),
    sale('2026-01-02', 'widget', 'hardware', 1, 10, 'acme', '1'),
    sale('2026-01-03', 'Widget', 'Hardware', 1, 10, 'Acme', '2'),
  ];
  const analytics = buildAnalytics(groupedOrders);

  assert.equal(analytics.topProducts[0].orders, 2);
  assert.equal(analytics.revenueByCategory[0].orders, 2);
  assert.equal(analytics.topCustomers[0].orders, 2);
  assert.equal(analytics.topCustomers[0].revenue, 30);
});
