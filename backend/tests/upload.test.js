import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import { app } from '../server.js';

const sampleUrl = new URL('../../sample-data/sales-sample.csv', import.meta.url);
const badSampleUrl = new URL('../../sample-data/bad-sample.csv', import.meta.url);

async function startServer() {
  const server = await new Promise((resolve) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  return { server, baseUrl: `http://127.0.0.1:${server.address().port}` };
}

async function withServer(callback) {
  const { server, baseUrl } = await startServer();
  try {
    return await callback(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function postFile(baseUrl, fileName, contents, type = 'text/csv') {
  const form = new FormData();
  form.append('file', new Blob([contents], { type }), fileName);
  const response = await fetch(`${baseUrl}/api/upload`, { method: 'POST', body: form });
  return { status: response.status, body: await response.json() };
}

test('uploads the sample fixture with the expected hand-checked analytics', async () => {
  await withServer(async (baseUrl) => {
    const response = await postFile(baseUrl, 'sales-sample.csv', await readFile(sampleUrl));

    assert.equal(response.status, 201);
    assert.deepEqual(response.body.analytics.summary, {
      totalRevenue: 1327.88,
      totalOrders: 8,
      lineItems: 8,
      totalProductsSold: 39,
      averageOrderValue: 165.99,
      bestSellingProduct: 'Notebook Set',
    });
  });
});

test('uploads the bad fixture with one valid row and a complete data-quality report', async () => {
  await withServer(async (baseUrl) => {
    const response = await postFile(baseUrl, 'bad-sample.csv', await readFile(badSampleUrl));

    assert.equal(response.status, 201);
    assert.deepEqual(response.body.analytics.summary, {
      totalRevenue: 50,
      totalOrders: 1,
      lineItems: 1,
      totalProductsSold: 2,
      averageOrderValue: 50,
      bestSellingProduct: 'Wireless Mouse',
    });
    assert.deepEqual(response.body.dataQuality, {
      totalRows: 4,
      validRows: 1,
      skippedRows: 3,
      reasons: { missing_field: 2, invalid_number: 0, non_positive_value: 1, invalid_date: 0 },
      examples: [
        { row: 3, reason: 'missing_field' },
        { row: 4, reason: 'non_positive_value' },
        { row: 5, reason: 'missing_field' },
      ],
    });
  });
});

test('returns 400 when no file is uploaded', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/upload`, { method: 'POST', body: new FormData() });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { message: 'Please upload a CSV file using the file field.' });
  });
});

test('returns 400 for a non-CSV upload', async () => {
  await withServer(async (baseUrl) => {
    const response = await postFile(baseUrl, 'notes.txt', 'not,csv', 'text/plain');

    assert.equal(response.status, 400);
    assert.deepEqual(response.body, { message: 'Only CSV files are supported.' });
  });
});

test('returns 413 for an upload over 10 MB', async () => {
  await withServer(async (baseUrl) => {
    const oversizedFile = Buffer.alloc((10 * 1024 * 1024) + 1, 'a');
    const response = await postFile(baseUrl, 'large.csv', oversizedFile);

    assert.equal(response.status, 413);
    assert.deepEqual(response.body, { message: 'CSV files must be 10 MB or smaller.' });
  });
});

test('returns 422 and data quality when every row is invalid', async () => {
  await withServer(async (baseUrl) => {
    const content = [
      'Date,Product,Category,Quantity,Price,Customer',
      '2026-02-31,Mouse,Electronics,2,25,Acme',
    ].join('\n');
    const response = await postFile(baseUrl, 'invalid.csv', content);

    assert.equal(response.status, 422);
    assert.equal(response.body.message, 'The CSV did not contain any valid sales rows.');
    assert.deepEqual(response.body.dataQuality, {
      totalRows: 1,
      validRows: 0,
      skippedRows: 1,
      reasons: { missing_field: 0, invalid_number: 0, non_positive_value: 0, invalid_date: 1 },
      examples: [{ row: 2, reason: 'invalid_date' }],
    });
  });
});

test('accepts a .csv extension regardless of MIME type', async () => {
  await withServer(async (baseUrl) => {
    for (const type of ['text/csv', 'application/vnd.ms-excel', 'text/plain', 'application/octet-stream']) {
      const response = await postFile(baseUrl, 'sales.CSV', await readFile(sampleUrl), type);
      assert.equal(response.status, 201, type);
    }
  });
});

test('returns 400 when the file uses an unexpected form field name', async () => {
  await withServer(async (baseUrl) => {
    const form = new FormData();
    form.append('wrong-field', new Blob([await readFile(sampleUrl)], { type: 'text/csv' }), 'sales.csv');
    const response = await fetch(`${baseUrl}/api/upload`, { method: 'POST', body: form });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      message: "Upload the CSV using the form field named 'file'.",
    });
  });
});

test('removes a missing-column upload after the endpoint returns 422', async () => {
  await withServer(async (baseUrl) => {
    const response = await postFile(baseUrl, 'missing-column.csv', 'Date,Product\n2026-01-01,Mouse');
    assert.equal(response.status, 422);

    await new Promise((resolve) => setTimeout(resolve, 75));
    const files = await readdir(new URL('../uploads/', import.meta.url));
    assert.deepEqual(files.sort(), ['.gitkeep']);
  });
});
