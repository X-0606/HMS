import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();

app.use(cors({
    origin: true, credentials: true
}));
app.use(express.json());

// Load routes dynamically after dotenv config
const authRoutes = await import('./routes/authroutes.js');
const adminRoutes = await import('./routes/admin_routes.js');
const studentRoutes = await import('./routes/student_routes.js');

app.use('/api/auth', authRoutes.default);
app.use('/api/admin', adminRoutes.default);
app.use('/api/student', studentRoutes.default);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`HMS Backend running on http://localhost:${PORT}`);
});
