import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import './Login.css';

const Login = ({ onLogin }) => {
    const [role, setRole] = useState('student');
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            let data;
            if (role === 'admin') {
                data = await api.adminLogin(identifier, password);
            } else {
                data = await api.studentLogin(identifier, password);
            }
            localStorage.setItem('hms_token', data.token);
            onLogin({ ...data.user, role: data.role, token: data.token });
            navigate(role === 'admin' ? '/admin' : '/student');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="login-page">
            <div className="bg-blob blob1"></div>
            <div className="bg-blob blob2"></div>

            <div className="login-wrapper">
                <div className="login-header">
                    <div className="logo-circle">
                        <span className="material-symbols-outlined">apartment</span>
                    </div>
                    <h1>Hostel Management</h1>
                    <p>Integrated Hostel Management & Room Allocation System</p>
                </div>

                <div className="login-card">
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Select Your Role</label>
                            <div className="role-container">
                                <div
                                    className={`role-box ${role === 'student' ? 'active' : ''}`}
                                    onClick={() => { setRole('student'); setIdentifier(''); setError(''); }}
                                >
                                    <span className="material-symbols-outlined">school</span>
                                    <p>Student</p>
                                </div>
                                <div
                                    className={`role-box ${role === 'admin' ? 'active' : ''}`}
                                    onClick={() => { setRole('admin'); setIdentifier(''); setError(''); }}
                                >
                                    <span className="material-symbols-outlined">admin_panel_settings</span>
                                    <p>Admin</p>
                                </div>
                            </div>
                        </div>

                        <div className="form-group">
                            <div className="username-header">
                                <label>{role === 'admin' ? 'Email Address' : 'Roll Number'}</label>
                            </div>
                            <div className="input-box">
                                <span className="material-symbols-outlined">person</span>
                                <input
                                    type={role === 'admin' ? 'email' : 'text'}
                                    placeholder={role === 'admin' ? 'Enter admin email' : 'Enter your roll number'}
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <div className="password-header">
                                <label>Password</label>
                            </div>
                            <div className="input-box">
                                <span className="material-symbols-outlined">lock</span>
                                <input
                                    type="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="error-box">
                                <span className="material-symbols-outlined">error</span>
                                {error}
                            </div>
                        )}

                        <button type="submit" className="login-btn" disabled={loading}>
                            {loading ? (
                                <span className="spinner"></span>
                            ) : (
                                <>Sign In <span className="material-symbols-outlined">arrow_forward</span></>
                            )}
                        </button>
                    </form>

                    <div className="login-footer">
                        Trouble accessing your account?
                        <span> Contact Support</span>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default Login;
