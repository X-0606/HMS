import db from '../config/db.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

// --- ADMIN LOGIN ---
export const adminLogin = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password)
        return res.status(400).json({ message: 'Email and password are required' });

    try {
        const result = await db.query('SELECT * FROM admin WHERE email = $1', [email]);
        if (result.rows.length === 0)
            return res.status(401).json({ message: 'Invalid ID or password' });

        const admin = result.rows[0];

        if (!admin.is_active)
            return res.status(403).json({ message: 'Account suspended, contact admin' });

        const isMatch = await bcrypt.compare(password, admin.password_hash);
        if (!isMatch)
            return res.status(401).json({ message: 'Invalid ID or password' });

        const token = jwt.sign(
            { id: admin.admin_id, role: 'admin', name: admin.name },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({ token, role: 'admin', user: { id: admin.admin_id, name: admin.name, email: admin.email } });
    } catch (err) {
        console.error('Admin login error:', err);
        res.status(500).json({ error: err.message });
    }
};

// --- STUDENT LOGIN ---
export const studentLogin = async (req, res) => {
    const { rollNo, password } = req.body;
    if (!rollNo || !password)
        return res.status(400).json({ message: 'Roll Number and password are required' });

    try {
        const result = await db.query('SELECT * FROM student WHERE r_no = $1', [rollNo]);

        if (result.rows.length === 0)
            return res.status(401).json({ message: 'Invalid ID or password' });

        const student = result.rows[0];

        if (!student.is_active)
            return res.status(403).json({ message: 'Account suspended, contact admin' });

        const isMatch = await bcrypt.compare(password, student.password_hash);
        if (!isMatch)
            return res.status(401).json({ message: 'Invalid ID or password' });

        const token = jwt.sign(
            { id: student.student_id, role: 'student', name: student.name },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            token,
            role: 'student',
            user: { id: student.student_id, name: student.name, rollNo: student.r_no }
        });
    } catch (err) {
        console.error('Student login error:', err);
        res.status(500).json({ error: err.message });
    }
};
