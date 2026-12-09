const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const { connectWithRetry, isDBConnected, getDBError } = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const aiRoutes = require('./routes/aiRoutes');
const userRoutes = require('./routes/userRoutes');
const blogRoutes = require('./routes/blogRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Increase limit to 5MB (or higher if needed)
// This is required for file upload if your image is > 100kb
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));

// Middleware
const allowedOrigins = new Set(
    [
        'http://localhost:5173',
        'http://localhost:4173',
        'https://advgenai-eta.vercel.app',
        process.env.FRONTEND_URL ? process.env.FRONTEND_URL.replace(/\/+$/, '') : null,
    ].filter(Boolean)
);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.has(origin) || origin.endsWith('.vercel.app')) {
                return callback(null, true);
            }
            return callback(null, true);
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
);

app.get('/', (req, res) => {
    res.json({
        status: 'ok',
        message: 'ShopMATE API is running...',
        database: isDBConnected() ? 'connected' : 'disconnected',
    });
});

app.get('/api/health', (req, res) => {
    const dbConnected = isDBConnected();
    res.status(dbConnected ? 200 : 503).json({
        status: dbConnected ? 'healthy' : 'degraded',
        database: dbConnected ? 'connected' : 'disconnected',
        ...(dbConnected ? {} : { error: getDBError() || 'Connecting to database...' }),
    });
});

// Return clear 503 for API routes if DB isn't ready yet
app.use('/api', (req, res, next) => {
    if (!isDBConnected()) {
        return res.status(503).json({
            message: 'Database is currently unavailable. Please check MONGO_URI / MongoDB Atlas cluster status and try again.',
            error: getDBError() || 'Database not connected',
        });
    }
    next();
});

// Routes
app.use('/api/products', productRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/users', userRoutes);
app.use('/api/blogs', blogRoutes);

// Bind port immediately so platforms like Render detect an open port,
// while connecting/retrying MongoDB in the background.
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    connectWithRetry();
});
