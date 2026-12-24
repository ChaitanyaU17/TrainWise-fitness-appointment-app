import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import 'dotenv/config';
import connectDB from './config/mongodb.js';
import connectCloudinary from './config/cloudinary.js';
import adminRouter from './routes/adminRoute.js';
import trainerRouter from './routes/trainerRoute.js';
import userRouter from './routes/userRoute.js';
import { sendErrorResponse } from './utils/errorResponse.js';

const app = express();
const port = process.env.PORT || 4000;
connectDB();
connectCloudinary();

const defaultOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'https://train-wise-fitness-appointment-app-yzjx.vercel.app',
    'https://train-wise-fitness-appointment-app-ydzo.vercel.app'
];
const envOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
    : [];
const allowedOrigins = [...new Set([...defaultOrigins, ...envOrigins])];

app.use(express.json());
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
    }
}));

app.use('/api/admin', adminRouter);
app.use('/api/trainer', trainerRouter);
app.use('/api/user', userRouter);

app.get('/', (req, res) => {
    res.send('Welcome to fitness server');
})

app.get('/api/health', async (req, res) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            await connectDB();
        }
        if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
            return res.status(503).json({
                success: false,
                offline: true,
                message: 'Network or database unavailable',
            });
        }
        await mongoose.connection.db.admin().ping();
        return res.json({ success: true, status: 'ok' });
    } catch (error) {
        return sendErrorResponse(res, error, 503);
    }
})

app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 400).json({ success: false, message: err.message || 'Server Error' });
});

app.listen(port, () => console.log('server is started', port));