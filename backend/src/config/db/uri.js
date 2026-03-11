import env from '../env.js';

const DB_NAME = env('DATABASE_NAME');
const DB_USERNAME = env('DATABASE_USERNAME');
const DB_PASSWORD = env('DATABASE_PASSWORD');

const COMPASS_URI = `mongodb://127.0.0.1:27017/${DB_NAME}`;
const ATLAS_URI = `mongodb+srv://${DB_USERNAME}:${DB_PASSWORD}@cluster0.9mqjtwm.mongodb.net/${DB_NAME}`;
const MONGO_URI = env('DATABASE_TYPE') == 'atlas' ? ATLAS_URI : COMPASS_URI;

export default MONGO_URI;
