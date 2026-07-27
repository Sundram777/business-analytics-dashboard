import fs from 'node:fs';
import csv from 'csv-parser';

const REQUIRED_COLUMNS = ['date', 'product', 'category', 'quantity', 'price', 'customer'];
const cleanKey = (key) => key.trim().toLowerCase();
const toNumber = (value) => Number(String(value).replace(/[$,]/g, '').trim());

export function parseSalesCsv(filePath) {
  return new Promise((resolve, reject) => {
    const rows = [];
    let checkedHeaders = false;
    fs.createReadStream(filePath)
      .pipe(csv({ mapHeaders: ({ header }) => cleanKey(header) }))
      .on('headers', (headers) => {
        checkedHeaders = true;
        const missing = REQUIRED_COLUMNS.filter((column) => !headers.includes(column));
        if (missing.length) reject(new Error(`CSV is missing required column(s): ${missing.join(', ')}.`));
      })
      .on('data', (row) => {
        const quantity = toNumber(row.quantity);
        const price = toNumber(row.price);
        const date = new Date(row.date);
        if (row.product && row.category && row.customer && Number.isFinite(quantity) && Number.isFinite(price) && !Number.isNaN(date.getTime())) {
          rows.push({ date, product: row.product.trim(), category: row.category.trim(), quantity, price, customer: row.customer.trim(), revenue: quantity * price });
        }
      })
      .on('error', reject)
      .on('end', () => checkedHeaders && resolve(rows));
  });
}
