import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { authAPI, dataAPI } from '../../../services/api';
import api from '../../../services/api';
import Modal from '../../../components/Modal';

const ManageDistrictAdmins = () => {
    const { user } = useAuth();
    const [districts, setDistricts] = useState([]);
    const [districtAdmins, setDistrictAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        districtId: '',
        email: ''
    });

    // Fetch districts and their admins
    useEffect(() => {
        const fetchData = async () => {
            try {
                const stateId = user?.state?.id;
                if (stateId) {
                    // Fetch districts
                    const districtsResponse = await dataAPI.getDistricts(stateId);
                    setDistricts(districtsResponse.data);

                    // Fetch district admins for these districts
                    const districtIds = districtsResponse.data.map(d => d.id);
                    if (districtIds.length > 0) {
                        const adminsResponse = await api.get(`/district-admins?districtIds=${districtIds.join(',')}`);
                        setDistrictAdmins(adminsResponse.data || []);
                    }
                }
                setLoading(false);
            } catch (err) {
                console.error('Error fetching data:', err);
                setError('Failed to load districts');
                setLoading(false);
            }
        };

        if (user) {
            fetchData();
        }
    }, [user]);

    const handleOpenForm = (district) => {
        setFormData({
            districtId: district.id.toString(),
            email: `${district.name.toLowerCase().replace(/\s+/g, '')}@gmail.com`
        });
        setIsModalOpen(true);
        setError(null);
        setSuccess(null);
    };

    const handleSave = async () => {
        setError(null);
        setSuccess(null);

        if (!formData.districtId || !formData.email) {
            setError('Please fill in all required fields');
            return;
        }

        try {
            await authAPI.registerDistrictAdmin({
                email: formData.email,
                districtId: parseInt(formData.districtId)
            });

            setSuccess(`Invitation email sent to ${formData.email}!`);
            setIsModalOpen(false);

            // Refresh the list
            refreshList();
        } catch (err) {
            console.error('Error creating district admin:', err);
            setError(err.response?.data?.error || 'Failed to create District Admin');
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this District Admin? This action cannot be undone.')) {
            return;
        }

        try {
            await dataAPI.deleteDistrictAdmin(userId);
            setSuccess('District Admin deleted successfully');
            refreshList();
        } catch (err) {
            console.error('Error deleting district admin:', err);
            setError('Failed to delete District Admin');
        }
    };

    const refreshList = async () => {
        const stateId = user?.state?.id;
        if (stateId) {
            const districtsResponse = await dataAPI.getDistricts(stateId);
            const districtIds = districtsResponse.data.map(d => d.id);
            if (districtIds.length > 0) {
                const adminsResponse = await api.get(`/district-admins?districtIds=${districtIds.join(',')}`);
                setDistrictAdmins(adminsResponse.data || []);
            } else {
                setDistrictAdmins([]);
            }
        }
    };

    const getAdminForDistrict = (districtId) => {
        return districtAdmins.find(admin => admin.district_id === districtId);
    };

    if (loading) {
        return <div className="dashboard-panel">Loading districts...</div>;
    }

    return (
        <div className="dashboard-panel">
            <div className="section-header">
                <h2 className="section-title">Manage District Admins</h2>
            </div>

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

            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr>
                            <th>District</th>
                            <th>Admin Email</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {districts.length === 0 ? (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
                                    No districts found. Please add districts for your state first.
                                </td>
                            </tr>
                        ) : (
                            districts.map(district => {
                                const admin = getAdminForDistrict(district.id);
                                return (
                                    <tr key={district.id}>
                                        <td>{district.name}</td>
                                        <td>{admin ? admin.email : '-'}</td>
                                        <td>
                                            {admin ? (
                                                <span className="badge badge-success">
                                                    Assigned
                                                </span>
                                            ) : (
                                                <span className="badge badge-secondary">
                                                    Not Assigned
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            {!admin ? (
                                                <button
                                                    className="btn btn-primary btn-sm"
                                                    onClick={() => handleOpenForm(district)}
                                                >
                                                    Invite Admin
                                                </button>
                                            ) : (
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}
                                                    onClick={() => handleDelete(admin.user_id)}
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Invite District Admin"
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
                        placeholder="e.g., pune@gmail.com"
                        required
                    />
                    <small style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                        An invitation link will be sent to this email.
                    </small>
                </div>

                {error && <div className="alert alert-danger">{error}</div>}
            </Modal>
        </div>
    );
};

export default ManageDistrictAdmins;
