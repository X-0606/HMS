import db from '../config/db.js';
import bcrypt from 'bcrypt';

// ============================================================
// HOSTEL MANAGEMENT
// ============================================================

export const getHostels = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT h.*, 
                   COUNT(r.room_id) AS room_count,
                   COALESCE(SUM(r.capacity), 0) AS actual_capacity
            FROM hostel h
            LEFT JOIN room r ON h.hostel_id = r.hostel_id
            GROUP BY h.hostel_id
            ORDER BY h.hostel_id
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const addHostel = async (req, res) => {
    const { name, type, address } = req.body;
    if (!name || !type) return res.status(400).json({ error: 'Name and type are required' });
    try {
        const result = await db.query(
            `INSERT INTO hostel (name, type, address) VALUES ($1, $2, $3) RETURNING *`,
            [name, type, address]
        );
        res.status(201).json({ message: 'Hostel created successfully', hostel: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateHostel = async (req, res) => {
    const { id } = req.params;
    const { name, type, address } = req.body;
    try {
        const result = await db.query(
            `UPDATE hostel SET name=$1, type=$2, address=$3 WHERE hostel_id=$4 RETURNING *`,
            [name, type, address, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Hostel not found' });
        res.json({ message: 'Hostel updated', hostel: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const deleteHostel = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM hostel WHERE hostel_id=$1', [id]);
        res.json({ message: 'Hostel deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ============================================================
// ROOM MANAGEMENT
// ============================================================

export const getRooms = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT r.*, h.name AS hostel_name, h.type AS hostel_type,
                   COUNT(s.student_id) AS current_occupancy
            FROM room r
            LEFT JOIN hostel h ON r.hostel_id = h.hostel_id
            LEFT JOIN student s ON s.room_id = r.room_id AND s.is_active = true
            GROUP BY r.room_id, h.name, h.type
            ORDER BY r.hostel_id, r.floor, r.room_number
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const addRoom = async (req, res) => {
    const { hostel_id, room_number, floor, capacity } = req.body;
    if (!hostel_id || !room_number || !capacity)
        return res.status(400).json({ error: 'hostel_id, room_number and capacity are required' });
    try {
        await db.query('BEGIN');
        const roomResult = await db.query(
            `INSERT INTO room (hostel_id, room_number, floor, capacity) VALUES ($1, $2, $3, $4) RETURNING *`,
            [hostel_id, room_number, floor || 0, capacity]
        );
        await db.query(
            `UPDATE hostel SET total_capacity = total_capacity + $1 WHERE hostel_id = $2`,
            [capacity, hostel_id]
        );
        await db.query('COMMIT');
        res.status(201).json({ message: 'Room added successfully', room: roomResult.rows[0] });
    } catch (err) {
        await db.query('ROLLBACK');
        if (err.code === '23505') return res.status(400).json({ error: 'Room number already exists in this hostel' });
        res.status(500).json({ error: err.message });
    }
};

export const updateRoom = async (req, res) => {
    const { id } = req.params;
    const { room_number, floor, capacity } = req.body;
    try {
        // Get old capacity for hostel update
        const old = await db.query('SELECT capacity, hostel_id FROM room WHERE room_id=$1', [id]);
        if (old.rows.length === 0) return res.status(404).json({ error: 'Room not found' });
        const diff = capacity - old.rows[0].capacity;

        await db.query('BEGIN');
        const result = await db.query(
            `UPDATE room SET room_number=$1, floor=$2, capacity=$3 WHERE room_id=$4 RETURNING *`,
            [room_number, floor, capacity, id]
        );
        if (diff !== 0) {
            await db.query(
                `UPDATE hostel SET total_capacity = total_capacity + $1 WHERE hostel_id=$2`,
                [diff, old.rows[0].hostel_id]
            );
        }
        await db.query('COMMIT');
        res.json({ message: 'Room updated', room: result.rows[0] });
    } catch (err) {
        await db.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    }
};

export const deleteRoom = async (req, res) => {
    const { id } = req.params;
    try {
        const old = await db.query('SELECT capacity, hostel_id FROM room WHERE room_id=$1', [id]);
        if (old.rows.length === 0) return res.status(404).json({ error: 'Room not found' });
        await db.query('BEGIN');
        await db.query('DELETE FROM room WHERE room_id=$1', [id]);
        await db.query(
            `UPDATE hostel SET total_capacity = GREATEST(0, total_capacity - $1) WHERE hostel_id=$2`,
            [old.rows[0].capacity, old.rows[0].hostel_id]
        );
        await db.query('COMMIT');
        res.json({ message: 'Room deleted' });
    } catch (err) {
        await db.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    }
};

// ============================================================
// STUDENT MANAGEMENT (F3, F4 - U5)
// ============================================================

export const getStudents = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT s.student_id, s.r_no, s.name, s.email, s.phone,
                   s.program, s.emergency_contact, s.guardian_name, s.is_active,
                   r.room_number, h.name AS hostel_name,
                   a.status AS allocation_status, a.join_date
            FROM student s
            LEFT JOIN room r ON s.room_id = r.room_id
            LEFT JOIN hostel h ON r.hostel_id = h.hostel_id
            LEFT JOIN allocation a ON a.student_id = s.student_id AND a.status = 'Active'
            ORDER BY s.student_id DESC
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const registerStudent = async (req, res) => {
    const { r_no, name, email, phone, program, emergency_contact, guardian_name, password } = req.body;
    if (!r_no || !name || !email || !password)
        return res.status(400).json({ error: 'Roll number, name, email and password are required' });
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await db.query(
            `INSERT INTO student (r_no, name, email, phone, program, emergency_contact, guardian_name, password_hash)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING student_id, r_no, name, email`,
            [r_no, name, email, phone, program, emergency_contact, guardian_name, hashedPassword]
        );
        res.status(201).json({ message: 'Student registered successfully', student: result.rows[0] });
    } catch (err) {
        if (err.code === '23505') return res.status(400).json({ error: 'Roll Number or Email already registered' });
        res.status(500).json({ error: err.message });
    }
};

export const updateStudent = async (req, res) => {
    const { id } = req.params;
    const { name, email, phone, program, emergency_contact, guardian_name } = req.body;
    try {
        const result = await db.query(
            `UPDATE student SET name=$1, email=$2, phone=$3, program=$4,
             emergency_contact=$5, guardian_name=$6
             WHERE student_id=$7 RETURNING student_id, r_no, name, email`,
            [name, email, phone, program, emergency_contact, guardian_name, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Student not found' });
        res.json({ message: 'Student updated', student: result.rows[0] });
    } catch (err) {
        if (err.code === '23505') return res.status(400).json({ error: 'Email already in use' });
        res.status(500).json({ error: err.message });
    }
};

export const deactivateStudent = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query(
            `UPDATE student SET is_active = false WHERE student_id=$1 RETURNING student_id, name`,
            [id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Student not found' });
        res.json({ message: 'Student deactivated', student: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const reactivateStudent = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query(
            `UPDATE student SET is_active = true WHERE student_id=$1 RETURNING student_id, name`,
            [id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Student not found' });
        res.json({ message: 'Student reactivated', student: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const resetStudentPassword = async (req, res) => {
    const { id } = req.params;
    const { password } = req.body;
    if (!password) return res.status(400).json({ error: 'Password is required' });
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query(`UPDATE student SET password_hash=$1 WHERE student_id=$2`, [hashedPassword, id]);
        res.json({ message: 'Password reset successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ============================================================
// ALLOCATION MANAGEMENT (F8, F9, F10 - U2)
// ============================================================

export const getAllocations = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT a.allocation_id, a.join_date, a.status,
                   s.student_id, s.r_no, s.name AS student_name,
                   r.room_id, r.room_number, r.floor,
                   h.name AS hostel_name
            FROM allocation a
            JOIN student s ON a.student_id = s.student_id
            JOIN room r ON a.room_id = r.room_id
            JOIN hostel h ON r.hostel_id = h.hostel_id
            ORDER BY a.allocation_id DESC
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const allocateRoom = async (req, res) => {
    const { student_id, room_id, join_date } = req.body;
    if (!student_id || !room_id) return res.status(400).json({ error: 'student_id and room_id are required' });
    try {
        await db.query('BEGIN');

        // Check room exists and capacity
        const roomResult = await db.query('SELECT capacity FROM room WHERE room_id=$1', [room_id]);
        if (roomResult.rows.length === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ error: 'Room not found' });
        }

        const occupancy = await db.query(
            'SELECT COUNT(*) FROM student WHERE room_id=$1 AND is_active=true', [room_id]
        );
        if (parseInt(occupancy.rows[0].count) >= roomResult.rows[0].capacity) {
            await db.query('ROLLBACK');
            return res.status(400).json({ error: 'Room is at full capacity (F9)' });
        }

        // Check student exists and has no active allocation
        const studentResult = await db.query(
            'SELECT room_id FROM student WHERE student_id=$1 AND is_active=true', [student_id]
        );
        if (studentResult.rows.length === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ error: 'Student not found' });
        }
        if (studentResult.rows[0].room_id !== null) {
            await db.query('ROLLBACK');
            return res.status(400).json({ error: 'Student already has an active room allocation (F10)' });
        }

        // Perform allocation
        await db.query('UPDATE student SET room_id=$1 WHERE student_id=$2', [room_id, student_id]);
        const alloc = await db.query(
            `INSERT INTO allocation (student_id, room_id, join_date, status)
             VALUES ($1, $2, $3, 'Active') RETURNING *`,
            [student_id, room_id, join_date || new Date().toISOString().split('T')[0]]
        );

        await db.query('COMMIT');
        res.status(201).json({ message: 'Room allocated successfully', allocation: alloc.rows[0] });
    } catch (err) {
        await db.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    }
};

export const vacateRoom = async (req, res) => {
    const { id } = req.params; // allocation_id
    try {
        await db.query('BEGIN');

        const alloc = await db.query(
            `SELECT * FROM allocation WHERE allocation_id=$1 AND status='Active'`, [id]
        );
        if (alloc.rows.length === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ error: 'Active allocation not found' });
        }

        await db.query(`UPDATE allocation SET status='Vacated' WHERE allocation_id=$1`, [id]);
        await db.query(`UPDATE student SET room_id=NULL WHERE student_id=$1`, [alloc.rows[0].student_id]);

        await db.query('COMMIT');
        res.json({ message: 'Room vacated successfully' });
    } catch (err) {
        await db.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    }
};

// ============================================================
// FEE MANAGEMENT (F11, F12 - U3)
// ============================================================

export const getAllFees = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT f.*, s.name AS student_name, s.r_no
            FROM fee f
            JOIN student s ON f.student_id = s.student_id
            ORDER BY f.fee_id DESC
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const recordFeePayment = async (req, res) => {
    const { student_id, amount, semester, payment_date, payment_mode, status } = req.body;
    if (!student_id || !amount || !semester)
        return res.status(400).json({ error: 'student_id, amount and semester are required' });
    if (parseFloat(amount) <= 0)
        return res.status(400).json({ error: 'Amount must be greater than 0' });
    try {
        const result = await db.query(
            `INSERT INTO fee (student_id, amount, semester, payment_date, payment_mode, status)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [student_id, amount, semester, payment_date || new Date().toISOString().split('T')[0],
             payment_mode || 'Online', status || 'Paid']
        );
        res.status(201).json({ message: 'Fee recorded successfully', fee: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateFeeRecord = async (req, res) => {
    const { id } = req.params;
    const { amount, semester, payment_date, payment_mode, status } = req.body;
    try {
        const result = await db.query(
            `UPDATE fee SET amount=$1, semester=$2, payment_date=$3, payment_mode=$4, status=$5
             WHERE fee_id=$6 RETURNING *`,
            [amount, semester, payment_date, payment_mode, status, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Fee record not found' });
        res.json({ message: 'Fee record updated', fee: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const deleteFeeRecord = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM fee WHERE fee_id=$1', [id]);
        res.json({ message: 'Fee record deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getStudentFees = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query(
            `SELECT * FROM fee WHERE student_id=$1 ORDER BY payment_date DESC`, [id]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ============================================================
// COMPLAINT MANAGEMENT (F15 - U4)
// ============================================================

export const getAllComplaints = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT c.*, s.name AS student_name, s.r_no,
                   a.name AS resolved_by_name
            FROM complaint c
            JOIN student s ON c.student_id = s.student_id
            LEFT JOIN admin a ON c.resolved_by = a.admin_id
            ORDER BY c.date_raised DESC
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateComplaint = async (req, res) => {
    const { id } = req.params;
    const { resolution_status, admin_remark } = req.body;
    const adminId = req.user.id;
    try {
        const result = await db.query(
            `UPDATE complaint SET resolution_status=$1, admin_remark=$2, resolved_by=$3
             WHERE complaint_id=$4 RETURNING *`,
            [resolution_status, admin_remark, adminId, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Complaint not found' });
        res.json({ message: 'Complaint updated', complaint: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ============================================================
// REPORTS (Dashboard summary)
// ============================================================

export const getReports = async (req, res) => {
    try {
        const [students, rooms, fees, complaints, allocations] = await Promise.all([
            db.query(`SELECT
                COUNT(*) AS total,
                COUNT(*) FILTER (WHERE is_active = true) AS active,
                COUNT(*) FILTER (WHERE is_active = false) AS inactive
                FROM student`),
            db.query(`SELECT
                COUNT(*) AS total_rooms,
                SUM(capacity) AS total_capacity,
                SUM((SELECT COUNT(*) FROM student s WHERE s.room_id = r.room_id AND s.is_active = true)) AS occupied
                FROM room r`),
            db.query(`SELECT
                COUNT(*) AS total,
                SUM(amount) FILTER (WHERE status = 'Paid') AS collected,
                COUNT(*) FILTER (WHERE status = 'Pending') AS pending_count,
                COUNT(*) FILTER (WHERE status = 'Overdue') AS overdue_count
                FROM fee`),
            db.query(`SELECT
                COUNT(*) AS total,
                COUNT(*) FILTER (WHERE resolution_status = 'Pending') AS pending,
                COUNT(*) FILTER (WHERE resolution_status = 'In-Progress') AS in_progress,
                COUNT(*) FILTER (WHERE resolution_status = 'Resolved') AS resolved
                FROM complaint`),
            db.query(`SELECT
                COUNT(*) FILTER (WHERE status = 'Active') AS active,
                COUNT(*) FILTER (WHERE status = 'Vacated') AS vacated
                FROM allocation`)
        ]);

        res.json({
            students: students.rows[0],
            rooms: rooms.rows[0],
            fees: fees.rows[0],
            complaints: complaints.rows[0],
            allocations: allocations.rows[0]
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
