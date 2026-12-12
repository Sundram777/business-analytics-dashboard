const toCents = (amount) => Math.round((amount + Number.EPSILON) * 100);
const fromCents = (cents) => cents / 100;
const sumBy = (items, selector) => items.reduce((total, item) => total + selector(item), 0);

function normalizeName(value) {
  const displayName = String(value).trim().replace(/\s+/g, ' ');
  return { displayName, key: displayName.toLocaleLowerCase() };
}

function compareByRevenue(left, right) {
  return right.revenue - left.revenue || left.name.localeCompare(right.name);
}

function getOrderKey(sale, index, hasOrderIdColumn) {
  if (!hasOrderIdColumn) return `line-item-${index}`;
  return sale.orderId ? `order-id-${sale.orderId}` : `blank-order-${index}`;
}

function aggregate(sales, selector, hasOrderIdColumn) {
  const map = new Map();

  sales.forEach((sale, index) => {
    const { key, displayName } = normalizeName(selector(sale));
    const current = map.get(key) || {
      name: displayName,
      revenueCents: 0,
      quantity: 0,
      orderKeys: new Set(),
    };

    current.revenueCents += toCents(sale.revenue);
    current.quantity += sale.quantity;
    current.orderKeys.add(getOrderKey(sale, index, hasOrderIdColumn));
    map.set(key, current);
  });

  return [...map.values()]
    .map(({ revenueCents, orderKeys, ...item }) => ({
      ...item,
      revenue: fromCents(revenueCents),
      orders: orderKeys.size,
    }))
    .sort(compareByRevenue);
}

function getMonthKey(date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function getMonthLabel(date) {
  return date.toLocaleString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function countOrders(sales, hasOrderIdColumn) {
  if (!hasOrderIdColumn) return sales.length;
  return new Set(sales.map((sale, index) => getOrderKey(sale, index, hasOrderIdColumn))).size;
}

function buildMonthlyRevenue(sales, hasOrderIdColumn) {
  const monthlyMap = new Map();

  sales.forEach((sale) => {
    const key = getMonthKey(sale.date);
    const current = monthlyMap.get(key) || {
      month: getMonthLabel(sale.date),
      revenueCents: 0,
      lineItems: [],
    };

    current.revenueCents += toCents(sale.revenue);
    current.lineItems.push(sale);
    monthlyMap.set(key, current);
  });

  return [...monthlyMap.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([, item]) => ({
      month: item.month,
      revenue: fromCents(item.revenueCents),
      orders: countOrders(item.lineItems, hasOrderIdColumn),
    }));
}

export function buildAnalytics(sales) {
  const hasOrderIdColumn = sales.some((sale) => sale.orderId !== undefined);
  const lineItems = sales.length;
  const totalRevenueCents = sumBy(sales, (sale) => toCents(sale.revenue));
  const totalRevenue = fromCents(totalRevenueCents);
  const totalOrders = countOrders(sales, hasOrderIdColumn);
  const products = aggregate(sales, (sale) => sale.product, hasOrderIdColumn);
  const categories = aggregate(sales, (sale) => sale.category, hasOrderIdColumn);
  const customers = aggregate(sales, (sale) => sale.customer, hasOrderIdColumn);
  const bestSellingProduct = [...products].sort((left, right) => (
    right.quantity - left.quantity
    || right.revenue - left.revenue
    || left.name.localeCompare(right.name)
  ))[0];
  const monthlyRevenue = buildMonthlyRevenue(sales, hasOrderIdColumn);
  const latestTransactions = [...sales]
    .sort((left, right) => right.date - left.date)
    .slice(0, 8)
    .map((sale, index) => ({
      id: `${sale.date.getTime()}-${index}`,
      date: sale.date.toISOString().slice(0, 10),
      product: normalizeName(sale.product).displayName,
      category: normalizeName(sale.category).displayName,
      customer: normalizeName(sale.customer).displayName,
      quantity: sale.quantity,
      revenue: fromCents(toCents(sale.revenue)),
    }));

  return {
    summary: {
      totalRevenue,
      totalOrders,
      lineItems,
      totalProductsSold: sumBy(sales, (sale) => sale.quantity),
      averageOrderValue: totalOrders ? fromCents(Math.round(totalRevenueCents / totalOrders)) : 0,
      bestSellingProduct: bestSellingProduct?.name || '—',
    },
    topProducts: products.slice(0, 5),
    revenueByProduct: products,
    revenueByCategory: categories,
    monthlyRevenue,
    topCustomers: customers.slice(0, 5),
    latestTransactions,
  };
}
