
DO $$ BEGIN
    CREATE TYPE hostel_type AS ENUM ('Boys', 'Girls');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE program_type AS ENUM ('B.Tech', 'M.Tech', 'PhD', 'MCA');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE allocation_status AS ENUM ('Active', 'Vacated', 'Pending');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE fee_status AS ENUM ('Paid', 'Pending', 'Overdue');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE payment_mode AS ENUM ('Online', 'Cash', 'Bank Transfer');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE complaint_category AS ENUM ('Plumbing', 'Electrical', 'Internet', 'Housekeeping', 'Other');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE resolution_status AS ENUM ('Pending', 'In-Progress', 'Resolved', 'Closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
 
-- TABLE CREATION


CREATE TABLE IF NOT EXISTS hostel (
    hostel_id      SERIAL PRIMARY KEY,
    name           VARCHAR(255) NOT NULL,
    type           hostel_type NOT NULL,
    total_capacity INTEGER DEFAULT 0,
    address        TEXT
);

CREATE TABLE IF NOT EXISTS admin (
    admin_id      SERIAL PRIMARY KEY,
    name          VARCHAR(255) NOT NULL,
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    is_active     BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS room (
    room_id     SERIAL PRIMARY KEY,
    hostel_id   INTEGER REFERENCES hostel(hostel_id) ON DELETE CASCADE,
    room_number VARCHAR(50) NOT NULL,
    floor       INTEGER,
    capacity    INTEGER NOT NULL,
    UNIQUE (hostel_id, room_number)
);

CREATE TABLE IF NOT EXISTS student (
    student_id        SERIAL PRIMARY KEY,
    r_no              VARCHAR(50) UNIQUE NOT NULL,
    name              VARCHAR(255) NOT NULL,
    email             VARCHAR(255) UNIQUE NOT NULL,
    phone             VARCHAR(20),
    room_id           INTEGER REFERENCES room(room_id) ON DELETE SET NULL,
    program           program_type,
    emergency_contact VARCHAR(20),
    guardian_name     VARCHAR(255),
    password_hash     TEXT NOT NULL,
    is_active         BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS allocation (
    allocation_id SERIAL PRIMARY KEY,
    student_id    INTEGER REFERENCES student(student_id) ON DELETE CASCADE,
    room_id       INTEGER REFERENCES room(room_id) ON DELETE CASCADE,
    join_date     DATE DEFAULT CURRENT_DATE,
    status        allocation_status DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS fee (
    fee_id       SERIAL PRIMARY KEY,
    student_id   INTEGER REFERENCES student(student_id) ON DELETE CASCADE,
    amount       DECIMAL(10,2) NOT NULL,
    semester     VARCHAR(50),
    payment_date DATE,
    payment_mode payment_mode,
    status       fee_status DEFAULT 'Pending'
);

CREATE TABLE IF NOT EXISTS complaint (
    complaint_id      SERIAL PRIMARY KEY,
    student_id        INTEGER REFERENCES student(student_id) ON DELETE CASCADE,
    resolved_by       INTEGER REFERENCES admin(admin_id) ON DELETE SET NULL,
    description       TEXT NOT NULL,
    category          complaint_category,
    date_raised       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolution_status resolution_status DEFAULT 'Pending',
    admin_remark      TEXT
);

-- =====================================================
-- SEED DATA
-- =====================================================

-- Admin (password: admin123)
INSERT INTO admin (name, email, password_hash) VALUES
    ('Super Admin', 'admin@nitc.ac.in', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi')
ON CONFLICT (email) DO NOTHING;

-- Hostels
INSERT INTO hostel (name, type, address) VALUES
    ('Aravali Boys Hostel',    'Boys',  'North Campus, NITC'),
    ('Vindhya Girls Hostel',   'Girls', 'South Campus, NITC'),
    ('Nilgiri Boys Hostel',    'Boys',  'East Campus, NITC')
ON CONFLICT DO NOTHING;

-- Rooms
INSERT INTO room (hostel_id, room_number, floor, capacity) VALUES
    (1, 'A-101', 1, 2), (1, 'A-102', 1, 2), (1, 'A-201', 2, 3), (1, 'A-202', 2, 3),
    (2, 'V-101', 1, 2), (2, 'V-102', 1, 2), (2, 'V-201', 2, 2),
    (3, 'N-101', 1, 4), (3, 'N-102', 1, 4)
ON CONFLICT DO NOTHING;

-- Update hostel capacities
UPDATE hostel h SET total_capacity = (
    SELECT COALESCE(SUM(r.capacity), 0) FROM room r WHERE r.hostel_id = h.hostel_id
);

-- Students (password: student123 for all)
-- Note: bcrypt hash of "student123"
INSERT INTO student (r_no, name, email, phone, program, emergency_contact, guardian_name, password_hash) VALUES
    ('B240158CS', 'Challa Leela Prasad', 'leela@nitc.ac.in',  '9876543210', 'B.Tech', '9876543211', 'Challa Raju',    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
    ('B240247CS', 'Mukka Sujith',        'sujith@nitc.ac.in', '9876543220', 'B.Tech', '9876543221', 'Mukka Rao',      '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
    ('B240111CS', 'A. Hari Babu',        'hari@nitc.ac.in',   '9876543230', 'B.Tech', '9876543231', 'A. Subba Rao',   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
    ('B240238CS', 'Moka Meghanad Sai',   'megha@nitc.ac.in',  '9876543240', 'B.Tech', '9876543241', 'Moka Krishnam',  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi')
ON CONFLICT (r_no) DO NOTHING;

-- Note: The hash above is bcrypt("password") from bcrypt.js — change to use your actual bcrypt hashes.
-- For testing, generate real hashes by running:
--   node -e "const b=require('bcrypt'); b.hash('student123',10).then(h=>console.log(h))"

