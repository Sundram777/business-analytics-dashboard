import fs from 'node:fs';
import csv from 'csv-parser';

const REQUIRED_COLUMNS = ['date', 'product', 'category', 'quantity', 'price', 'customer'];
const ORDER_ID_HEADERS = new Set(['orderid', 'order id', 'order_id', 'order-id']);
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const NUMBER_PATTERN = /^[+-]?\$?(?:(?:\d{1,3}(?:,\d{3})+)|\d+)(?:\.\d+)?$/;

export class CsvValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CsvValidationError';
    this.status = 422;
  }
}

const createDataQuality = () => ({
  totalRows: 0,
  validRows: 0,
  skippedRows: 0,
  reasons: {
    missing_field: 0,
    invalid_number: 0,
    non_positive_value: 0,
    invalid_date: 0,
  },
  examples: [],
});

const cleanHeader = (header) => {
  const value = String(header).replace(/^\uFEFF/, '').trim().toLowerCase();
  return ORDER_ID_HEADERS.has(value) ? 'orderid' : value;
};
const cleanText = (value) => String(value ?? '').trim();

function parsePositiveNumber(value) {
  const text = cleanText(value);
  if (!text) return { kind: 'missing' };
  if (!NUMBER_PATTERN.test(text)) return { kind: 'invalid' };

  const number = Number(text.replace(/[$,]/g, ''));
  if (!Number.isFinite(number)) return { kind: 'invalid' };
  if (number <= 0) return { kind: 'non_positive' };
  return { kind: 'valid', value: number };
}

function parseUtcDate(value) {
  const match = DATE_PATTERN.exec(cleanText(value));
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }

  return date;
}

function recordSkippedRow(dataQuality, rowNumber, reason) {
  dataQuality.skippedRows += 1;
  dataQuality.reasons[reason] += 1;
  if (dataQuality.examples.length < 5) {
    dataQuality.examples.push({ row: rowNumber, reason });
  }
}

function validateRow(row, rowNumber, dataQuality) {
  dataQuality.totalRows += 1;

  const product = cleanText(row.product);
  const category = cleanText(row.category);
  const customer = cleanText(row.customer);
  const dateValue = cleanText(row.date);
  const quantityValue = cleanText(row.quantity);
  const priceValue = cleanText(row.price);

  if (!product || !category || !customer || !dateValue || !quantityValue || !priceValue) {
    recordSkippedRow(dataQuality, rowNumber, 'missing_field');
    return null;
  }

  const date = parseUtcDate(dateValue);
  if (!date) {
    recordSkippedRow(dataQuality, rowNumber, 'invalid_date');
    return null;
  }

  const quantity = parsePositiveNumber(quantityValue);
  const price = parsePositiveNumber(priceValue);
  if (quantity.kind === 'invalid' || price.kind === 'invalid') {
    recordSkippedRow(dataQuality, rowNumber, 'invalid_number');
    return null;
  }
  if (quantity.kind === 'non_positive' || price.kind === 'non_positive') {
    recordSkippedRow(dataQuality, rowNumber, 'non_positive_value');
    return null;
  }

  dataQuality.validRows += 1;
  return {
    date,
    product,
    category,
    quantity: quantity.value,
    price: price.value,
    customer,
    orderId: Object.hasOwn(row, 'orderid') ? cleanText(row.orderid) : undefined,
    revenue: quantity.value * price.value,
  };
}

export function parseSalesCsv(filePath) {
  return new Promise((resolve, reject) => {
    const sales = [];
    const dataQuality = createDataQuality();
    let settled = false;
    let headersValidated = false;
    let rowNumber = 1;

    const settle = (callback, value) => {
      if (settled) return;
      settled = true;
      callback(value);
    };

    const fileStream = fs.createReadStream(filePath);
    const csvStream = csv({
      mapHeaders: ({ header }) => cleanHeader(header),
    });
    fileStream.pipe(csvStream);

    fileStream.on('error', (error) => settle(reject, error));
    csvStream
      .on('headers', (headers) => {
        const missing = REQUIRED_COLUMNS.filter((column) => !headers.includes(column));
        if (missing.length) {
          settle(reject, new CsvValidationError(`CSV is missing required column(s): ${missing.join(', ')}.`));
          csvStream.destroy();
          fileStream.destroy();
          return;
        }
        headersValidated = true;
      })
      .on('data', (row) => {
        rowNumber += 1;
        if (settled) return;
        const sale = validateRow(row, rowNumber, dataQuality);
        if (sale) sales.push(sale);
      })
      .on('error', (error) => settle(reject, error))
      .on('end', () => {
        if (!headersValidated) {
          settle(reject, new CsvValidationError('CSV is missing a valid header row.'));
          return;
        }
        settle(resolve, { sales, dataQuality });
      });
  });
}
