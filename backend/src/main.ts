
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import { authRouter } from './routes/auth';
import { templatesRouter } from './routes/templates';
import { presentationsRouter } from './routes/presentations';
import { filesRouter } from './routes/files';
import { adminRouter } from './routes/admin';

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || '*' , credentials: true }));
app.use(bodyParser.json({ limit: '1mb' }));

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/templates', templatesRouter);
app.use('/api/v1/presentations', presentationsRouter);
app.use('/api/v1/files', filesRouter);
app.use('/api/v1/admin', adminRouter);

const port = process.env.PORT || 4000;
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/slidegen';
mongoose.connect(mongoUri).then(() => {
  console.log('Connected to MongoDB');
  app.listen(port, () => console.log('Backend listening on test', port));
}).catch(err => {
  console.error('Mongo connection error', err);
  process.exit(1);
});
