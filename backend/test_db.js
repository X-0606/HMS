import { query } from './config/db.js';

async function registerStudent() {
  const studentData = {
    r_no: 'B220000CS', // Typical NITC Roll No format
    name: 'Challa Leela Prasad',
    email: 'leela_b220000cs@nitc.ac.in',
    phone: '9876543210',
    program: 'B.Tech', // Ensure this exists in your 'program_type' enum!
    password_hash: 'this_is_a_fake_hash_for_testing'
  };

  const sql = `
    INSERT INTO student (r_no, name, email, phone, program, password_hash)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING student_id, name, program;
  `;

  const values = [
    studentData.r_no,
    studentData.name,
    studentData.email,
    studentData.phone,
    studentData.program,
    studentData.password_hash
  ];

  try {
    const res = await query(sql, values);
    console.log("🚀 Student Registered Successfully!");
    console.table(res.rows); // Prints a nice table in your terminal
  } catch (err) {
    console.error("❌ Database Error:", err.message);
  } finally {
    process.exit();
  }
}

registerStudent();