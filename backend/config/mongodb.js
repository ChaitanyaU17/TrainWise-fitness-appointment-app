import mongoose from 'mongoose';

let listenersRegistered = false;

const connectDB = async () => {
    if (!listenersRegistered) {
        mongoose.connection.on('connected', () => console.log('Database Connected'));
        mongoose.connection.on('error', (err) => console.log('Database Error:', err.message));
        listenersRegistered = true;
    }

    if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
        return;
    }

    try {
        await mongoose.connect(`${process.env.MONGODB_URI}/trainer`, {
            serverSelectionTimeoutMS: 5000,
        });
    } catch (error) {
        console.log('Initial DB connection failed:', error.message);
    }
}

export default connectDB;
