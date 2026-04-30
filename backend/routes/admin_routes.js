import express from 'express';
import { verifyToken } from '../middleware/jwttoken.js';
import {
    getHostels, addHostel, updateHostel, deleteHostel,
    getRooms, addRoom, updateRoom, deleteRoom,
    getStudents, registerStudent, updateStudent, deactivateStudent, reactivateStudent, resetStudentPassword,
    getAllocations, allocateRoom, vacateRoom,
    getAllFees, recordFeePayment, updateFeeRecord, deleteFeeRecord, getStudentFees,
    getAllComplaints, updateComplaint,
    getReports
} from '../controllers/admin_controller.js';

const router = express.Router();

// Apply admin JWT verification to all admin routes
router.use(verifyToken);

// Hostels
router.get('/hostels', getHostels);
router.post('/hostels', addHostel);
router.put('/hostels/:id', updateHostel);
router.delete('/hostels/:id', deleteHostel);

// Rooms
router.get('/rooms', getRooms);
router.post('/rooms', addRoom);
router.put('/rooms/:id', updateRoom);
router.delete('/rooms/:id', deleteRoom);

// Students
router.get('/students', getStudents);
router.post('/register-student', registerStudent);
router.put('/students/:id', updateStudent);
router.patch('/students/:id/deactivate', deactivateStudent);
router.patch('/students/:id/reactivate', reactivateStudent);
router.patch('/students/:id/reset-password', resetStudentPassword);

// Allocations
router.get('/allocations', getAllocations);
router.post('/allocate-room', allocateRoom);
router.patch('/allocations/:id/vacate', vacateRoom);

// Fees
router.get('/fees', getAllFees);
router.post('/fees', recordFeePayment);
router.put('/fees/:id', updateFeeRecord);
router.delete('/fees/:id', deleteFeeRecord);
router.get('/fees/student/:id', getStudentFees);

// Complaints
router.get('/complaints', getAllComplaints);
router.patch('/complaints/:id', updateComplaint);

// Reports
router.get('/reports', getReports);

export default router;
