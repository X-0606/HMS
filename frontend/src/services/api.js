const BASE_URL = 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('hms_token');

const headers = () => ({
    'Content-Type': 'application/json',
    ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {})
});

const request = async (method, path, body) => {
    const res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers: headers(),
        ...(body ? { body: JSON.stringify(body) } : {})
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || data.message || 'Request failed');
    return data;
};

export const api = {
    // Auth
    adminLogin: (email, password) => request('POST', '/auth/admin/login', { email, password }),
    studentLogin: (rollNo, password) => request('POST', '/auth/student/login', { rollNo, password }),

    // Admin - Hostels
    getHostels: () => request('GET', '/admin/hostels'),
    addHostel: (data) => request('POST', '/admin/hostels', data),
    updateHostel: (id, data) => request('PUT', `/admin/hostels/${id}`, data),
    deleteHostel: (id) => request('DELETE', `/admin/hostels/${id}`),

    // Admin - Rooms
    getRooms: () => request('GET', '/admin/rooms'),
    addRoom: (data) => request('POST', '/admin/rooms', data),
    updateRoom: (id, data) => request('PUT', `/admin/rooms/${id}`, data),
    deleteRoom: (id) => request('DELETE', `/admin/rooms/${id}`),

    // Admin - Students
    getStudents: () => request('GET', '/admin/students'),
    registerStudent: (data) => request('POST', '/admin/register-student', data),
    updateStudent: (id, data) => request('PUT', `/admin/students/${id}`, data),
    deactivateStudent: (id) => request('PATCH', `/admin/students/${id}/deactivate`),
    reactivateStudent: (id) => request('PATCH', `/admin/students/${id}/reactivate`),
    resetStudentPassword: (id, password) => request('PATCH', `/admin/students/${id}/reset-password`, { password }),

    // Admin - Allocations
    getAllocations: () => request('GET', '/admin/allocations'),
    allocateRoom: (data) => request('POST', '/admin/allocate-room', data),
    vacateRoom: (id) => request('PATCH', `/admin/allocations/${id}/vacate`),

    // Admin - Fees
    getAllFees: () => request('GET', '/admin/fees'),
    recordFee: (data) => request('POST', '/admin/fees', data),
    updateFee: (id, data) => request('PUT', `/admin/fees/${id}`, data),
    deleteFee: (id) => request('DELETE', `/admin/fees/${id}`),
    getStudentFees: (id) => request('GET', `/admin/fees/student/${id}`),

    // Admin - Complaints
    getAllComplaints: () => request('GET', '/admin/complaints'),
    updateComplaint: (id, data) => request('PATCH', `/admin/complaints/${id}`, data),

    // Admin - Reports
    getReports: () => request('GET', '/admin/reports'),

    // Student
    getProfile: () => request('GET', '/student/profile'),
    getFees: () => request('GET', '/student/fees'),
    getComplaints: () => request('GET', '/student/complaints'),
    raiseComplaint: (data) => request('POST', '/student/complaints', data),
};
