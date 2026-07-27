import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import uploadRoutes from './routes/uploadRoutes.js';

export const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.get('/api/health', (_request, response) => response.json({ status: 'ok' }));
app.use('/api', uploadRoutes);
app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(error.status || 500).json({ message: error.message || 'An unexpected error occurred.' });
});

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  app.listen(port, () => console.log(`Analytics API running at http://localhost:${port}`));
}
