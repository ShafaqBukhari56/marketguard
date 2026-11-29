const express = require('express');
const pool = require('../config/db');
const router = express.Router();

// ADD A NEW BATCH (Incoming Stock)
router.post('/', async (req, res) => {
    try {
        const { product_id, batch_number, expiration_date, shelf_location, quantity } = req.body;

        // Validate that the product exists first
        const productExists = await pool.query('SELECT * FROM products WHERE id = $1', [product_id]);
        if (productExists.rows.length === 0) {
            return res.status(404).json({ error: 'Product not found. Cannot add batch.' });
        }

        const newBatch = await pool.query(
            'INSERT INTO batches (product_id, batch_number, expiration_date, shelf_location, quantity) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [product_id, batch_number, expiration_date, shelf_location, quantity]
        );

        res.status(201).json({ message: 'Batch added successfully', batch: newBatch.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while adding batch' });
    }
});

// GET ALL BATCHES (With Product Names Joined)
router.get('/', async (req, res) => {
    try {
        // This SQL JOIN gets the batch info AND the product name
        const allBatches = await pool.query(`
            SELECT b.id, b.batch_number, b.expiration_date, b.shelf_location, b.quantity, p.name AS product_name 
            FROM batches b
            JOIN products p ON b.product_id = p.id
            ORDER BY b.expiration_date ASC
        `);
        res.json(allBatches.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while fetching batches' });
    }
});

module.exports = router;