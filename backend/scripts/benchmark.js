import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { app } from '../server.js';
import { createSalesCsv, generateCsvFile, generatedDirectory } from './generateCsv.js';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const maxUploadBytes = 10 * 1024 * 1024;
const uploadRuns = 5;
const seed = 20261212;

const median = (values) => {
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.floor(sorted.length / 2)];
};

function findLargestRowCount() {
  let low = 1;
  let high = 250000;

  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    const bytes = Buffer.byteLength(createSalesCsv(middle, seed));
    if (bytes < maxUploadBytes) low = middle;
    else high = middle - 1;
  }

  return low;
}

async function startServer() {
  const server = await new Promise((resolve) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  return { server, baseUrl: `http://127.0.0.1:${server.address().port}` };
}

async function measureUpload(baseUrl, filePath) {
  const content = await readFile(filePath);
  const form = new FormData();
  form.append('file', new Blob([content], { type: 'text/csv' }), path.basename(filePath));

  const rssBefore = process.memoryUsage().rss;
  const startedAt = process.hrtime.bigint();
  const response = await fetch(`${baseUrl}/api/upload`, { method: 'POST', body: form });
  const body = await response.json();
  const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
  const rssDeltaBytes = process.memoryUsage().rss - rssBefore;

  if (response.status !== 201) {
    throw new Error(`Benchmark upload failed: ${response.status} ${body.message}`);
  }

  return { elapsedMs, rssDeltaBytes };
}

async function benchmarkSize(baseUrl, rowCount) {
  const outputPath = path.join(generatedDirectory, `benchmark-${rowCount}.csv`);
  const generated = await generateCsvFile(rowCount, outputPath, seed);
  const measurements = [];

  for (let run = 0; run < uploadRuns; run += 1) {
    measurements.push(await measureUpload(baseUrl, outputPath));
  }

  return {
    rows: rowCount,
    fileSizeMiB: Number((generated.bytes / 1024 / 1024).toFixed(2)),
    medianResponseMs: Number(median(measurements.map((item) => item.elapsedMs)).toFixed(2)),
    medianRssDeltaMiB: Number((median(measurements.map((item) => item.rssDeltaBytes)) / 1024 / 1024).toFixed(2)),
  };
}

const { server, baseUrl } = await startServer();
try {
  const largestRowCount = findLargestRowCount();
  const rowCounts = [10000, 50000, largestRowCount];
  const results = [];

  for (const rowCount of rowCounts) {
    results.push(await benchmarkSize(baseUrl, rowCount));
  }

  console.log(JSON.stringify({
    command: 'npm run benchmark --prefix backend',
    method: 'measured locally, in-process, 5 uploads per size, median',
    environment: {
      cpu: os.cpus()[0]?.model || 'Unknown',
      ramGiB: Number((os.totalmem() / 1024 ** 3).toFixed(2)),
      node: process.version,
      os: `${os.type()} ${os.release()} ${os.arch()}`,
    },
    results,
  }, null, 2));
} finally {
  await new Promise((resolve) => server.close(resolve));
}
