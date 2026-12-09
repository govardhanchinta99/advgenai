const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const { connectDB } = require('./config/db');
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

// Routes
app.use('/api/products', productRoutes);
app.use('/api/ai', aiRoutes);
app.use("/api/users",userRoutes);
app.use("/api/blogs",blogRoutes);

app.get('/', (req, res) => {
    res.send('ShopMATE API is running...');
});

// Connect to DB and start server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});