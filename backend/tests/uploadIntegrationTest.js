import { readFile } from 'node:fs/promises';
import { app } from '../server.js';

const server = app.listen(0, async () => {
  try {
    const port = server.address().port;
    const form = new FormData();
    const sample = await readFile(new URL('../../sample-data/sales-sample.csv', import.meta.url));
    form.append('file', new Blob([sample], { type: 'text/csv' }), 'sales-sample.csv');
    const response = await fetch(`http://127.0.0.1:${port}/api/upload`, { method: 'POST', body: form });
    const body = await response.json();
    if (!response.ok) throw new Error(JSON.stringify(body));
    console.log(JSON.stringify({
      status: response.status,
      revenue: body.analytics.summary.totalRevenue,
      orders: body.analytics.summary.totalOrders,
      bestSelling: body.analytics.summary.bestSellingProduct,
      months: body.analytics.monthlyRevenue.length,
      transactions: body.analytics.latestTransactions.length,
    }));
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});
