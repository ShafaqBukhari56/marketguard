const express = require('express');
const pool = require('../config/db');
const router = express.Router();

// ADD A NEW PRODUCT
router.post('/', async (req, res) => {
    try {
        const { name, barcode, category } = req.body;

        // Check if product with this barcode already exists
        const existingProduct = await pool.query('SELECT * FROM products WHERE barcode = $1', [barcode]);
        if (existingProduct.rows.length > 0) {
            return res.status(400).json({ error: 'A product with this barcode already exists' });
        }

        const newProduct = await pool.query(
            'INSERT INTO products (name, barcode, category) VALUES ($1, $2, $3) RETURNING *',
            [name, barcode, category]
        );

        res.status(201).json({ message: 'Product added successfully', product: newProduct.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while adding product' });
    }
});

// GET ALL PRODUCTS
router.get('/', async (req, res) => {
    try {
        const allProducts = await pool.query('SELECT * FROM products ORDER BY id DESC');
        res.json(allProducts.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while fetching products' });
    }
});

module.exports = router;