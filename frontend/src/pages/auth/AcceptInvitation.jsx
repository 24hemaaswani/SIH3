import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';

const AcceptInvitation = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [loading, setLoading] = useState(false);

    const userId = searchParams.get('userId');
    const token = searchParams.get('token');

    useEffect(() => {
        if (!userId || !token) {
            setError('Invalid invitation link. Please check your email.');
        }
    }, [userId, token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            await authAPI.acceptInvitation({
                userId,
                token,
                password: formData.password
            });
            setSuccess('Account activated successfully! Redirecting to login...');
            setTimeout(() => {
                navigate('/auth/login');
            }, 2000);
        } catch (err) {
            console.error('Accept invitation error:', err);
            setError(err.response?.data?.error || 'Failed to accept invitation');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container" style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            backgroundColor: 'var(--bg-secondary)'
        }}>
            <div className="auth-card" style={{
                backgroundColor: 'var(--bg-primary)',
                padding: 'var(--space-8)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)',
                width: '100%',
                maxWidth: '400px'
            }}>
                <h2 style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
                    Accept Invitation
                </h2>
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 'var(--space-6)' }}>
                    Set your password to activate your District Admin account.
                </p>

                {error && (
                    <div className="alert alert-danger" style={{ marginBottom: 'var(--space-4)' }}>
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success" style={{ marginBottom: 'var(--space-4)' }}>
                        {success}
                    </div>
                )}

                {!success && (
                    <form onSubmit={handleSubmit}>
                        <div className="form-group" style={{ marginBottom: 'var(--space-4)' }}>
                            <label className="form-label">New Password</label>
                            <input
                                type="password"
                                className="form-input"
                                style={{ width: '100%', padding: 'var(--space-2)' }}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                                disabled={!!error && !userId}
                            />
                        </div>

                        <div className="form-group" style={{ marginBottom: 'var(--space-6)' }}>
                            <label className="form-label">Confirm Password</label>
                            <input
                                type="password"
                                className="form-input"
                                style={{ width: '100%', padding: 'var(--space-2)' }}
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                required
                                disabled={!!error && !userId}
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                            disabled={loading || (!!error && !userId)}
                        >
                            {loading ? 'Activating...' : 'Activate Account'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AcceptInvitation;
