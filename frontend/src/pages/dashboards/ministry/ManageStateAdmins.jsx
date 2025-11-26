import React, { useState, useEffect } from 'react';
import { authAPI, dataAPI } from '../../../services/api';
import Modal from '../../../components/Modal';

const ManageStateAdmins = () => {
    const [states, setStates] = useState([]);
    const [stateAdmins, setStateAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        stateId: '',
        email: ''
    });

    // Fetch states and their admins
    useEffect(() => {
        const fetchData = async () => {
            try {
                const statesRes = await dataAPI.getStates();
                setStates(statesRes.data);

                // Fetch all state admins
                const adminsRes = await dataAPI.getStateAdmins();
                setStateAdmins(adminsRes.data || []);

                setLoading(false);
            } catch (err) {
                console.error('Error fetching data:', err);
                setError('Failed to load data');
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleOpenForm = (state) => {
        setFormData({
            stateId: state.id.toString(),
            email: `${state.name.toLowerCase().replace(/\s+/g, '')}@gov.in`
        });
        setIsModalOpen(true);
        setError(null);
        setSuccess(null);
    };

    const handleSave = async () => {
        setError(null);
        setSuccess(null);

        if (!formData.stateId || !formData.email) {
            setError('Please fill in all required fields');
            return;
        }

        try {
            await authAPI.registerStateAdmin({
                email: formData.email,
                stateId: parseInt(formData.stateId)
            });

            setSuccess(`Invitation email sent to ${formData.email}!`);
            setIsModalOpen(false);

            // Refresh the list
            refreshList();
        } catch (err) {
            console.error('Error inviting state admin:', err);
            setError(err.response?.data?.error || 'Failed to invite State Admin');
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this State Admin? This action cannot be undone.')) {
            return;
        }

        try {
            await dataAPI.deleteStateAdmin(userId);
            setSuccess('State Admin deleted successfully');
            refreshList();
        } catch (err) {
            console.error('Error deleting state admin:', err);
            setError('Failed to delete State Admin');
        }
    };

    const refreshList = async () => {
        try {
            const adminsRes = await dataAPI.getStateAdmins();
            setStateAdmins(adminsRes.data || []);
        } catch (err) {
            console.error('Error refreshing list:', err);
        }
    };

    const getAdminForState = (stateId) => {
        return stateAdmins.find(admin => {
            // Find admin whose state matches this stateId
            const stateFromAdmin = states.find(s => s.name === admin.state);
            return stateFromAdmin?.id === stateId;
        });
    };

    if (loading) return <div className="dashboard-panel">Loading...</div>;

    return (
        <div className="dashboard-panel">
            <div className="section-header">
                <h2 className="section-title">Manage State Admins</h2>
            </div>

            {error && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>{error}</div>}
            {success && <div className="alert alert-success" style={{ marginBottom: '1rem' }}>{success}</div>}

            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr>
                            <th>State</th>
                            <th>Admin Email</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {states.map(state => {
                            const admin = getAdminForState(state.id);
                            return (
                                <tr key={state.id}>
                                    <td>{state.name}</td>
                                    <td>{admin ? admin.email : '-'}</td>
                                    <td>
                                        {admin ? (
                                            <span className="badge badge-success">ASSIGNED</span>
                                        ) : (
                                            <span className="badge badge-secondary">NOT ASSIGNED</span>
                                        )}
                                    </td>
                                    <td>
                                        {admin ? (
                                            <button
                                                className="btn btn-outline btn-sm"
                                                onClick={() => handleDelete(admin.id)}
                                            >
                                                Delete
                                            </button>
                                        ) : (
                                            <button
                                                className="btn btn-primary btn-sm"
                                                onClick={() => handleOpenForm(state)}
                                            >
                                                Invite Admin
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                        {states.length === 0 && (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'center' }}>No states found</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Invite State Admin"
                footer={
                    <>
                        <button className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleSave}>Send Invitation</button>
                    </>
                }
            >
                <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input
                        type="email"
                        className="form-input"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="e.g., maharashtra@gov.in"
                        required
                    />
                    <small style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                        An invitation email will be sent with a link to set their password.
                    </small>
                </div>
                {error && <div className="alert alert-danger">{error}</div>}
            </Modal>
        </div>
    );
};

export default ManageStateAdmins;
