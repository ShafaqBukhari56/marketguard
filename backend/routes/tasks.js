const express = require('express');
const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const router = express.Router();

// GENERATE TASKS FOR EXPIRING BATCHES (Creates them as UNASSIGNED)
router.post('/generate', async (req, res) => {
    try {
        // Find batches expiring within the next 60 days that DO NOT already have a task.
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

        // Loop through the expiring batches and create an UNASSIGNED task
        let tasksCreated = 0;
        for (let batch of expiringBatches.rows) {
            await pool.query(
                "INSERT INTO tasks (batch_id, assigned_to, status) VALUES ($1, NULL, 'PENDING')",
                [batch.batch_id]
            );
            tasksCreated++;
        }

        res.status(201).json({ message: `Successfully generated ${tasksCreated} unassigned tasks!` });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while generating tasks' });
    }
});

// GET ALL TASKS (For Manager and Employee Dashboards)
// GET TASKS (Filtered by User Role)
// GET ALL TASKS (Secured by Role)
router.get('/', async (req, res) => {
    try {
        const token = req.header("Authorization")?.replace("Bearer ", "");
        if (!token) return res.status(401).json({ error: "No token, authorization denied" });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        let query = `
            SELECT 
                t.id, 
                t.status, 
                t.assigned_to,
                b.batch_number, 
                b.shelf_location, 
                p.name AS product_name, 
                COALESCE(u.name, 'Unassigned') AS assigned_to_name
            FROM tasks t
            JOIN batches b ON t.batch_id = b.id
            JOIN products p ON b.product_id = p.id
            LEFT JOIN users u ON t.assigned_to = u.id
        `;
        
        let values = [];

        // Strict Role Check: Only filter if the user is an EMPLOYEE
        // Managers will skip this block and get ALL tasks
        if (decoded.role === 'EMPLOYEE') {
            query += ` WHERE t.assigned_to = $1`;
            values = [decoded.id];
        }
        
        query += ` ORDER BY t.id DESC`;

        const allTasks = await pool.query(query, values);
        
        // Debugging log in backend terminal to see what Manager is getting
        console.log(`User Role: ${decoded.role} - Sending ${allTasks.rows.length} tasks`);

        res.json(allTasks.rows);
    } catch (err) {
        console.error("Tasks GET Error:", err.message);
        res.status(500).json({ error: 'Server error while fetching tasks' });
    }
});

// ASSIGN A TASK TO A SPECIFIC EMPLOYEE
router.put('/:id/assign', async (req, res) => {
    try {
        const { id } = req.params;
        const { employee_id } = req.body;

        // If employee_id is empty, it sets it to null (unassigned)
        const assignedId = employee_id === '' ? null : employee_id;

        const updatedTask = await pool.query(
            'UPDATE tasks SET assigned_to = $1 WHERE id = $2 RETURNING *',
            [assignedId, id]
        );

        if (updatedTask.rows.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json({ message: 'Task assigned successfully', task: updatedTask.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while assigning task' });
    }
});

// UPDATE TASK STATUS (Completed or Removed)
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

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