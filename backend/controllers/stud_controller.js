import db from '../config/db.js';

// GET Student Profile with room + hostel info (F5)
export const getStudentProfile = async (req, res) => {
    const studentId = req.user.id;
    try {
        const result = await db.query(`
            SELECT s.student_id, s.r_no, s.name, s.email, s.phone,
                   s.program, s.emergency_contact, s.guardian_name,
                   r.room_number, r.floor, r.capacity,
                   h.name AS hostel_name, h.type AS hostel_type, h.address AS hostel_address,
                   a.join_date, a.status AS allocation_status
            FROM student s
            LEFT JOIN room r ON s.room_id = r.room_id
            LEFT JOIN hostel h ON r.hostel_id = h.hostel_id
            LEFT JOIN allocation a ON a.student_id = s.student_id AND a.status = 'Active'
            WHERE s.student_id = $1
        `, [studentId]);

        if (result.rows.length === 0)
            return res.status(404).json({ message: 'Student not found' });

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET Student Fee History (F13)
export const getFeeHistory = async (req, res) => {
    const studentId = req.user.id;
    try {
        const result = await db.query(
            `SELECT fee_id, amount, semester, payment_date, payment_mode, status
             FROM fee WHERE student_id=$1 ORDER BY payment_date DESC`,
            [studentId]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET Student Complaints (F14)
export const getMyComplaints = async (req, res) => {
    const studentId = req.user.id;
    try {
        const result = await db.query(
            `SELECT complaint_id, description, category, date_raised, resolution_status, admin_remark
             FROM complaint WHERE student_id=$1 ORDER BY date_raised DESC`,
            [studentId]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST Raise Complaint (F14 - U4)
export const raiseComplaint = async (req, res) => {
    const { description, category } = req.body;
    const studentId = req.user.id;

    // E1: Description under 20 chars → validation error
    if (!description || description.trim().length < 20)
        return res.status(400).json({ error: 'Description must be at least 20 characters' });

    if (!category)
        return res.status(400).json({ error: 'Category is required' });

    try {
        // E2: Student has no active allocation → complaint blocked
        const studentResult = await db.query(
            `SELECT room_id FROM student WHERE student_id=$1 AND is_active=true`, [studentId]
        );
        if (studentResult.rows.length === 0 || studentResult.rows[0].room_id === null) {
            return res.status(400).json({ error: 'You must have an active room allocation to raise a complaint (E2)' });
        }

        const result = await db.query(
            `INSERT INTO complaint (student_id, description, category)
             VALUES ($1, $2, $3) RETURNING *`,
            [studentId, description.trim(), category]
        );
        res.status(201).json({ message: 'Complaint raised successfully', complaint: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
