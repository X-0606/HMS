import express from 'express';
import { adminLogin, studentLogin } from '../controllers/auth_controller.js';
const router = express.Router();

router.post('/admin/login', adminLogin);
router.post('/student/login', studentLogin);

// Keep backward compat
router.post('/login', adminLogin);

export default router;
