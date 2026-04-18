import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middleware/errorHandler';
import { authRoutes } from './routes/authRoutes';
import { questionnaireRoutes } from './routes/questionnaireRoutes';
import { bookingRoutes } from './routes/bookingRoutes';
import { providerRoutes } from './routes/providerRoutes';

export const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  return res.status(200).json({ ok: true, uptime: process.uptime() });
});

app.use('/api/auth', authRoutes);
app.use('/api/questionnaire', questionnaireRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/provider', providerRoutes);

app.use(errorHandler);
