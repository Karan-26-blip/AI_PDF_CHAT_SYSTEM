import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import config from './config.js';
import router from './routes/index.js';
import { errorHandler } from './middleware/index.js';
import { Document } from './models/index.js';

const app = express();
app.use(cors({ origin: config.clientUrl }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', router);
app.use(errorHandler);

await mongoose.connect(config.mongoUri);
await Document.updateMany({ status: 'processing' }, { status: 'failed', error: 'Server restarted. Delete and upload again.' });
app.listen(config.port, () => console.log(`API running on http://localhost:${config.port}`));
