import mongoose from 'mongoose';
import MONGO_URI from './uri.js';

const connectDB = async () => {
  try {
    console.info('db', 'Connecting database...');
    const conn = await mongoose.connect(MONGO_URI);
    console.log('db', `Database connected: ${conn.connection.host}/${conn.connection.name}.`);
  } catch (err) {
    console.error('db', 'Database connection failed', err);
    process.exit(1);
  }
};

export default connectDB;
