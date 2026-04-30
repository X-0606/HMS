import express from 'express';
import { verifyToken } from '../middleware/jwttoken.js';
import {
    getStudentProfile,
    getFeeHistory,
    getMyComplaints,
    raiseComplaint
} from '../controllers/stud_controller.js';

const router = express.Router();

router.use(verifyToken);

router.get('/profile', getStudentProfile);
router.get('/fees', getFeeHistory);
router.get('/complaints', getMyComplaints);
router.post('/complaints', raiseComplaint);

export default router;
