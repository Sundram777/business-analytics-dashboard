import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';
import { CsvValidationError, parseSalesCsv } from '../services/csvService.js';

const header = 'Date,Product,Category,Quantity,Price,Customer';
const serviceUrl = pathToFileURL(fileURLToPath(new URL('../services/csvService.js', import.meta.url))).href;

async function withCsv(content, callback) {
  const filePath = path.join(tmpdir(), `vista-csv-${randomUUID()}.csv`);
  await writeFile(filePath, content, 'utf8');
  try {
    return await callback(filePath);
  } finally {
    await rm(filePath, { force: true });
  }
}

test('parses a valid CSV row into a UTC date', async () => {
  await withCsv(`${header}\n2026-05-01,Mouse,Electronics,2,25.00,Acme`, async (filePath) => {
    const { sales, dataQuality } = await parseSalesCsv(filePath);

    assert.equal(sales.length, 1);
    assert.equal(sales[0].date.toISOString().slice(0, 10), '2026-05-01');
    assert.equal(sales[0].date.getUTCMonth(), 4);
    assert.deepEqual(dataQuality, {
      totalRows: 1,
      validRows: 1,
      skippedRows: 0,
      reasons: { missing_field: 0, invalid_number: 0, non_positive_value: 0, invalid_date: 0 },
      examples: [],
    });
  });
});

test('reports a blank quantity as a missing field', async () => {
  await withCsv(`${header}\n2026-01-01,Mouse,Electronics,,25,Acme`, async (filePath) => {
    const { dataQuality } = await parseSalesCsv(filePath);
    assert.equal(dataQuality.skippedRows, 1);
    assert.equal(dataQuality.reasons.missing_field, 1);
    assert.deepEqual(dataQuality.examples, [{ row: 2, reason: 'missing_field' }]);
  });
});

test('reports a blank price as a missing field', async () => {
  await withCsv(`${header}\n2026-01-01,Mouse,Electronics,2,   ,Acme`, async (filePath) => {
    const { dataQuality } = await parseSalesCsv(filePath);
    assert.equal(dataQuality.skippedRows, 1);
    assert.equal(dataQuality.reasons.missing_field, 1);
  });
});

test('reports a negative quantity as non-positive', async () => {
  await withCsv(`${header}\n2026-01-01,Mouse,Electronics,-2,25,Acme`, async (filePath) => {
    const { dataQuality } = await parseSalesCsv(filePath);
    assert.equal(dataQuality.reasons.non_positive_value, 1);
  });
});

test('reports a non-numeric value as invalid_number', async () => {
  await withCsv(`${header}\n2026-01-01,Mouse,Electronics,two,25,Acme`, async (filePath) => {
    const { dataQuality } = await parseSalesCsv(filePath);
    assert.equal(dataQuality.reasons.invalid_number, 1);
  });
});

test('supports quoted commas and formatted currency values', async () => {
  await withCsv(`${header}\n2026-01-01,"Mouse, Wireless",Electronics,2,"$1,200.50",Acme`, async (filePath) => {
    const { sales } = await parseSalesCsv(filePath);
    assert.equal(sales[0].product, 'Mouse, Wireless');
    assert.equal(sales[0].price, 1200.5);
    assert.equal(sales[0].revenue, 2401);
  });
});

test('accepts BOM-prefixed, padded, mixed-case headers', async () => {
  const bomHeader = '\uFEFF Date , PRODUCT , category , Quantity , PRICE , Customer ';
  await withCsv(`${bomHeader}\n2026-01-01,Mouse,Electronics,2,25,Acme`, async (filePath) => {
    const { sales } = await parseSalesCsv(filePath);
    assert.equal(sales.length, 1);
  });
});

test('rejects missing required columns with a 422 validation error', async () => {
  await withCsv('Date,Product\n2026-01-01,Mouse', async (filePath) => {
    await assert.rejects(
      parseSalesCsv(filePath),
      (error) => error instanceof CsvValidationError
        && error.status === 422
        && error.message.includes('category'),
    );
  });
});

test('rejects a non-ISO date format', async () => {
  await withCsv(`${header}\n05/01/2026,Mouse,Electronics,2,25,Acme`, async (filePath) => {
    const { dataQuality } = await parseSalesCsv(filePath);
    assert.equal(dataQuality.reasons.invalid_date, 1);
  });
});

test('rejects impossible calendar dates', async () => {
  await withCsv(`${header}\n2026-02-31,Mouse,Electronics,2,25,Acme`, async (filePath) => {
    const { dataQuality } = await parseSalesCsv(filePath);
    assert.equal(dataQuality.reasons.invalid_date, 1);
  });
});

test('keeps ISO dates in May across Kolkata and Los Angeles timezones', async () => {
  await withCsv(`${header}\n2026-05-01,Mouse,Electronics,2,25,Acme`, async (filePath) => {
    const script = [
      `import { parseSalesCsv } from ${JSON.stringify(serviceUrl)};`,
      'const { sales } = await parseSalesCsv(process.env.CSV_TEST_FILE);',
      'console.log(JSON.stringify({ date: sales[0].date.toISOString().slice(0, 10), month: sales[0].date.getUTCMonth() + 1 }));',
    ].join(' ');

    for (const timezone of ['Asia/Kolkata', 'America/Los_Angeles']) {
      const result = spawnSync(process.execPath, ['--input-type=module', '--eval', script], {
        encoding: 'utf8',
        env: { ...process.env, TZ: timezone, CSV_TEST_FILE: filePath },
      });

      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(JSON.parse(result.stdout), { date: '2026-05-01', month: 5 });
    }
  });
});

test('recognizes Order ID as an OrderID header variant', async () => {
  const orderHeader = `${header}, Order ID`;
  await withCsv(`${orderHeader}\n2026-01-01,Mouse,Electronics,2,25,Acme,INV-100`, async (filePath) => {
    const { sales } = await parseSalesCsv(filePath);
    assert.equal(sales[0].orderId, 'INV-100');
  });
});
