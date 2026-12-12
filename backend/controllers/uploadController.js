import fs from 'node:fs';
import { parseSalesCsv } from '../services/csvService.js';
import { buildAnalytics } from '../services/analyticsService.js';

export async function uploadSalesCsv(request, response, next) {
  if (!request.file) return response.status(400).json({ message: 'Please upload a CSV file using the file field.' });
  try {
    const { sales, dataQuality } = await parseSalesCsv(request.file.path);
    if (!sales.length) {
      return response.status(422).json({
        message: 'The CSV did not contain any valid sales rows.',
        dataQuality,
      });
    }
    const analytics = buildAnalytics(sales);
    return response.status(201).json({
      message: 'Sales data analyzed successfully.',
      fileName: request.file.originalname,
      analytics,
      dataQuality,
    });
  } catch (error) {
    return next(error);
  } finally {
    fs.unlink(request.file.path, () => {});
  }
}
