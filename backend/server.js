const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); 

// Import Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const batchRoutes = require('./routes/batches');
const taskRoutes = require('./routes/tasks'); // ONLY ONCE
const reportRoutes = require('./routes/reports');

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/tasks', taskRoutes); // ONLY ONCE
app.use('/api/reports', reportRoutes);

// Test Route
app.get('/', (req, res) => {
    res.send('MarketGuard API is running!');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});