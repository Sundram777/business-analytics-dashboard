const round = (number) => Math.round((number + Number.EPSILON) * 100) / 100;
const sumBy = (items, selector) => items.reduce((total, item) => total + selector(item), 0);
const aggregate = (sales, keySelector) => {
  const map = new Map();
  sales.forEach((sale) => {
    const key = keySelector(sale);
    const current = map.get(key) || { name: key, revenue: 0, quantity: 0, orders: 0 };
    current.revenue += sale.revenue;
    current.quantity += sale.quantity;
    current.orders += 1;
    map.set(key, current);
  });
  return [...map.values()].map((item) => ({ ...item, revenue: round(item.revenue) })).sort((a, b) => b.revenue - a.revenue);
};

export function buildAnalytics(sales) {
  const totalRevenue = round(sumBy(sales, (sale) => sale.revenue));
  const products = aggregate(sales, (sale) => sale.product);
  const bestSellingProduct = [...products].sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)[0];
  const categories = aggregate(sales, (sale) => sale.category);
  const customers = aggregate(sales, (sale) => sale.customer);
  const monthlyMap = new Map();
  sales.forEach((sale) => {
    const month = sale.date.toLocaleString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
    const key = `${sale.date.getUTCFullYear()}-${String(sale.date.getUTCMonth() + 1).padStart(2, '0')}`;
    const current = monthlyMap.get(key) || { month, revenue: 0, orders: 0 };
    current.revenue += sale.revenue;
    current.orders += 1;
    monthlyMap.set(key, current);
  });
  const monthlyRevenue = [...monthlyMap.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, item]) => ({ ...item, revenue: round(item.revenue) }));
  const latestTransactions = [...sales].sort((a, b) => b.date - a.date).slice(0, 8).map((sale, index) => ({
    id: `${sale.date.getTime()}-${index}`, date: sale.date.toISOString().slice(0, 10), product: sale.product, category: sale.category, customer: sale.customer, quantity: sale.quantity, revenue: round(sale.revenue),
  }));
  return {
    summary: { totalRevenue, totalOrders: sales.length, totalProductsSold: sumBy(sales, (sale) => sale.quantity), averageOrderValue: round(totalRevenue / sales.length), bestSellingProduct: bestSellingProduct?.name || '—' },
    topProducts: products.slice(0, 5), revenueByProduct: products, revenueByCategory: categories, monthlyRevenue, topCustomers: customers.slice(0, 5), latestTransactions,
  };
}
