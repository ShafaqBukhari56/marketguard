const express = require('express');
const pool = require('../config/db');
const router = express.Router();

// GET EMPLOYEE PERFORMANCE (For Reports)
router.get('/employee-performance', async (req, res) => {
    try {
        const performance = await pool.query(`
            SELECT 
                u.id, 
                u.name,
                COUNT(CASE WHEN t.status = 'PENDING' THEN 1 END) as assigned_tasks,
                COUNT(CASE WHEN t.status = 'COMPLETED' THEN 1 END) as completed_tasks,
                COUNT(CASE WHEN t.status = 'REMOVED' THEN 1 END) as removed_tasks
            FROM users u
            LEFT JOIN tasks t ON u.id = t.assigned_to
            WHERE u.role = 'EMPLOYEE'
            GROUP BY u.id, u.name
        `);
        res.json(performance.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;