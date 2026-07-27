import { Router } from 'express';
import { uploadSalesCsv } from '../controllers/uploadController.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();
router.post('/upload', upload.single('file'), uploadSalesCsv);
export default router;
