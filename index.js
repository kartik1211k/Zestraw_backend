const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const colors = require('colors');
const language = require('./middleware/language');
const { SUPPORTED_LANGUAGES } = require('./utils/i18n');

// Load env vars
dotenv.config();

const startServer = async () => {
    await connectDB();

    const app = express();

    // Body parser
    app.use(express.json());

    // Enable CORS
    const options = {
        origin: '*',
    };
    app.use(cors(options));

    // Resolve request language and attach req.t translator
    app.use(language);

    // Dev logging middleware
    if (process.env.NODE_ENV === 'development') {
        app.use(morgan('dev'));
    }

    // Auth Routes
    app.use('/api/auth', require('./routes/authRoutes'));

    // Product Routes
    app.use('/api/products', require('./routes/productRoutes'));

    // Order Routes
    app.use('/api/orders', require('./routes/orderRoutes'));

    // Public Impact Routes
    app.use('/api/impact', require('./routes/impactRoutes'));

    // Marketplace Routes
    app.use('/api/marketplace', require('./routes/marketplaceRoutes'));

    // Supported Languages Route
    app.get('/api/languages', (req, res) => {
        res.status(200).json({
            success: true,
            current: req.language,
            supported: SUPPORTED_LANGUAGES
        });
    });

    // Health Check Route
    app.get('/', (req, res) => {
        res.send(req.t('health.ok'));
    });

    const PORT = process.env.PORT || 8000;

    app.listen(PORT, () => {
        console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold);
    });
};

startServer().catch((error) => {
    console.error(`Failed to start server: ${error.message}`.red.bold);
    process.exit(1);
});
