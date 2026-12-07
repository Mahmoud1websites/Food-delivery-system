import 'dotenv/config';
import express from 'express';
import authRoutes from './src/routes/auth';
import CookieParser from 'cookie-parser';
import cors from 'cors';

const app = express();

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
    throw new Error('Set JWT_SECRET and DATABASE_URL in .env');
}

app.use(express.json());
app.use(CookieParser());
app.use(cors({
    origin: ['http://localhost:5173'],
    credentials: true
}));
app.use('/api/auth', authRoutes);

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Listening to port ${port}`);
});