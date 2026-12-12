import 'dotenv/config';
import fs from 'node:fs/promises';
import cors from 'cors';
import express from 'express';
import uploadRoutes from './routes/uploadRoutes.js';

export const app = express();
const port = process.env.PORT || 5000;
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: corsOrigin }));
app.use(express.json());
app.get('/api/health', (_request, response) => response.json({ status: 'ok' }));
app.use('/api', uploadRoutes);
app.use(async (error, request, response, _next) => {
  if (request.file?.path) {
    await fs.unlink(request.file.path).catch(() => {});
  }

  if (error.code === 'LIMIT_FILE_SIZE') {
    return response.status(413).json({ message: 'CSV files must be 10 MB or smaller.' });
  }
  if (error.name === 'MulterError') {
    return response.status(400).json({ message: "Upload the CSV using the form field named 'file'." });
  }
  if (error.status === 400) {
    return response.status(400).json({ message: error.message });
  }
  if (error.status === 422) {
    return response.status(422).json({ message: error.message });
  }

  return response.status(500).json({ message: 'An unexpected error occurred.' });
});

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  app.listen(port, () => console.log(`Analytics API running at http://localhost:${port}`));
}
