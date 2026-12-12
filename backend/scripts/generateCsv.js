import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
export const generatedDirectory = path.resolve(currentDirectory, '../generated');

const products = [
  ['Wireless Mouse', 'Electronics', 29.99],
  ['Office Chair', 'Furniture', 249],
  ['Notebook Set', 'Stationery', 12.5],
  ['Desk Lamp', 'Furniture', 44],
  ['USB-C Hub', 'Electronics', 79.95],
];
const customers = ['Acme Inc', 'Northstar Co', 'Globex Ltd', 'Initech', 'Umbrella Corp'];

function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (items, random) => items[Math.floor(random() * items.length)];

export function createSalesCsv(rowCount, seed = 20261212) {
  const random = createRandom(seed);
  const rows = ['Date,Product,Category,Quantity,Price,Customer,OrderID'];

  for (let index = 0; index < rowCount; index += 1) {
    const [product, category, basePrice] = pick(products, random);
    const customer = pick(customers, random);
    const quantity = 1 + Math.floor(random() * 5);
    const price = (basePrice * (0.9 + (random() * 0.2))).toFixed(2);
    const day = 1 + Math.floor(random() * 28);
    const month = 1 + Math.floor(random() * 12);
    const date = `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const orderId = `ORD-${String(Math.floor(index / 2) + 1).padStart(7, '0')}`;
    rows.push(`${date},${product},${category},${quantity},${price},${customer},${orderId}`);
  }

  return `${rows.join('\n')}\n`;
}

export async function generateCsvFile(rowCount, outputPath, seed = 20261212) {
  const csv = createSalesCsv(rowCount, seed);
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, csv, 'utf8');
  return { outputPath, bytes: Buffer.byteLength(csv), rowCount };
}

if (process.argv[1] && process.argv[1].endsWith('generateCsv.js')) {
  const rowCount = Number(process.argv[2]);
  const outputPath = process.argv[3] || path.join(generatedDirectory, `sales-${rowCount}.csv`);

  if (!Number.isInteger(rowCount) || rowCount <= 0) {
    throw new Error('Usage: node scripts/generateCsv.js <positive-row-count> [output-path]');
  }

  generateCsvFile(rowCount, outputPath).then(({ bytes }) => {
    console.log(JSON.stringify({ rowCount, outputPath, bytes }));
  });
}
