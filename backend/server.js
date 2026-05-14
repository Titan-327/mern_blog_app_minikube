const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const blogRoutes = require('./routes/blogRoutes');


// Load environment variables
dotenv.config();

// Connect to MongoDB (Internal K8s Service)
connectDB();

const app = express();

/**
 * Global Middleware
 */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Update CORS to allow your local frontend to communicate with the Minikube IP
app.use(cors({
  origin: '*', // For development, you can restrict this to your React URL later
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));




/**
 * Static Folder Serving
 * This is CRITICAL for the Kubernetes Volume Mount.
 * It allows the frontend to access images stored in the 'uploads' folder.
 */
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

/**
 * API Routes
 */
app.use('/api/users', userRoutes);
app.use('/api/blogs', blogRoutes);

// Root Route
app.get('/', (req, res) => {
  res.send('Blog App API is running on Kubernetes...');
});

/**
 * Error Handling Middleware
 */
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
});

app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

/**
 * Graceful Shutdown for Kubernetes
 * Ensures MongoDB connections are closed when the Pod is deleted.
 */
process.on('SIGTERM', () => {
  console.info('SIGTERM signal received. Closing HTTP server...');
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
});