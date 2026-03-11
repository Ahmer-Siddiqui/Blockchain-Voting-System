import cors from 'cors';
import express from 'express';
import fileUpload from 'express-fileupload';
import ErrorHandler from './utils/apiHandlers/ErrorHandler.js';
import apiRouter from './routes/router.js';
import env from './config/env.js';
// import handleValidationError from "./utils/apiHandlers/ValidationErrorHandler";

const app = express();

const HOST_NAME = env('HOST_NAME');

let whitelist = [HOST_NAME];
let corsOptions = {
  origin: function (origin, callback) {
    if (whitelist.indexOf(origin) !== -1 || !origin) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
};

// app.use(cors(corsOptions));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload());

app.use('/public', express.static('public'));
app.use('/api', apiRouter);

app.get('/', (_, res) => res.send('BVS-server live!'));
app.get('*', (_, res) => res.send('Api Route not exist!'));

app.use((error, req, res, next) => {
  try {
    // Handle Mongoose validation errors
    if (error?.name === 'ValidationError') {
      let message = '';
      const missing = Object.keys(error.errors).filter(
        (key) => error.errors[key]?.kind === 'required'
      );
      message = missing?.length
        ? `The following fields are required: ${missing.join(', ')}.`
        : Object.keys(error.errors)
            .map((key) => `${key}: ${error.errors[key].message}`)
            .join('; ');

      return ErrorHandler(message, 400, res); // Ensure ErrorHandler is defined and works correctly
    }

    // Handle Mongoose duplicate key errors
    if (error?.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      const message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`;
      return ErrorHandler(message, 400, res);
    }

    // For any other errors, we can handle them in a more generic way
    return ErrorHandler(error.message || 'Internal server error', 500, res);
  } catch (err) {
    // Log the error and handle cases where the error handler itself fails
    console.error('Error in error handling middleware:', err);
    return ErrorHandler(err.message || 'Internal server error', 500, res);
  }
});

export default app;
