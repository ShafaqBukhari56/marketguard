const express = require('express');
const pool = require('../config/db');
const router = express.Router();

// GENERATE TASKS FOR EXPIRING BATCHES
router.post('/generate', async (req, res) => {
    try {
        const employee = await pool.query("SELECT id FROM users WHERE role = 'EMPLOYEE' LIMIT 1");
        if (employee.rows.length === 0) {
            return res.status(400).json({ error: 'No employees found to assign tasks to.' });
        }
        const employeeId = employee.rows[0].id;

        const expiringBatches = await pool.query(`
            SELECT b.id AS batch_id 
            FROM batches b
            LEFT JOIN tasks t ON b.id = t.batch_id
            WHERE b.expiration_date <= CURRENT_DATE + INTERVAL '60 days'
            AND b.expiration_date >= CURRENT_DATE
            AND t.id IS NULL
        `);

        if (expiringBatches.rows.length === 0) {
            return res.json({ message: 'No new expiring batches found. No tasks generated.' });
        }

        let tasksCreated = 0;
        for (let batch of expiringBatches.rows) {
            await pool.query(
                "INSERT INTO tasks (batch_id, assigned_to, status) VALUES ($1, $2, 'PENDING')",
                [batch.batch_id, employeeId]
            );
            tasksCreated++;
        }

        res.status(201).json({ message: `Successfully generated ${tasksCreated} new tasks!` });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while generating tasks' });
    }
});

// GET ALL TASKS
router.get('/', async (req, res) => {
    try {
        const allTasks = await pool.query(`
            SELECT t.id, t.status, b.batch_number, b.shelf_location, p.name AS product_name, u.name AS assigned_to_name
            FROM tasks t
            JOIN batches b ON t.batch_id = b.id
            JOIN products p ON b.product_id = p.id
            JOIN users u ON t.assigned_to = u.id
            ORDER BY t.id DESC
        `);
        res.json(allTasks.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while fetching tasks' });
    }
});
// UPDATE TASK STATUS (Completed or Removed)
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validate status
        if (!['PENDING', 'COMPLETED', 'REMOVED'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const updateTask = await pool.query(
            'UPDATE tasks SET status = $1 WHERE id = $2 RETURNING *',
            [status, id]
        );

        if (updateTask.rows.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json({ message: 'Task updated successfully', task: updateTask.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while updating task' });
    }
});
module.exports = router;