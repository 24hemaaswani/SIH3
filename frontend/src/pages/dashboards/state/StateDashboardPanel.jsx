import React, { useEffect, useState } from 'react';
import StatCard from '../../../components/StatCard';
import { stateStats } from '../../../data/mockData';
import IndiaMap from '../../../components/maps/IndiaMap';
import { dataAPI } from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';

const StateDashboardPanel = ({ formatCurrency }) => {
    const { user } = useAuth();
    const [districts, setDistricts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Get stats for the logged-in user's state, fallback to Maharashtra if not found
    const stateName = user?.state?.name || 'Maharashtra';
    const stats = stateStats[stateName] || stateStats.Maharashtra;

    useEffect(() => {
        const fetchDistricts = async () => {
            try {
                // If user has a state assigned, use it. Otherwise default to a known ID or handle error.
                // The login response structure: user.state might be an object or ID.
                // Based on authController: user.state is the state object.
                const stateId = user?.state?.id;

                if (stateId) {
                    const response = await dataAPI.getDistricts(stateId);
                    setDistricts(response.data);
                } else {
                    // Fallback or error if no state assigned
                    console.warn("No state ID found for user");
                }
            } catch (err) {
                console.error("Failed to fetch districts", err);
                setError("Failed to load district data");
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchDistricts();
        }
    }, [user]);

    return (
        <div className="dashboard-panel">
            {/* State KPIs */}
            <div className="kpi-row">
                <StatCard
                    icon="💰"
                    value={formatCurrency(stats.fundAllocated)}
                    label="Total Fund Released"
                    color="var(--color-primary)"
                />
                <StatCard
                    icon="📈"
                    value="76%"
                    label="Fund Utilized"
                    color="var(--color-secondary)"
                />
                <StatCard
                    icon="🏘️"
                    value={districts.length > 0 ? districts.length : stats.districts}
                    label="Districts Reporting"
                    color="var(--color-accent)"
                />
                <StatCard
                    icon="⏳"
                    value={stats.projectsProposed}
                    label="Pending Approvals"
                    color="var(--color-warning)"
                />
            </div>

            {/* GIS Map Placeholder */}
            <div className="dashboard-section">
                <div className="section-header">
                    <h2 className="section-title">District-wise Progress Map</h2>
                </div>
                <IndiaMap />
            </div>

            {/* District-wise Status */}
            <div className="dashboard-section">
                <div className="section-header">
                    <h2 className="section-title">District Fund Status</h2>
                </div>

                <div className="table-wrapper">
                    {loading ? (
                        <p>Loading district data...</p>
                    ) : error ? (
                        <p className="text-danger">{error}</p>
                    ) : (
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>District Name</th>
                                    <th>Fund Released</th>
                                    <th>Fund Utilized</th>
                                    <th>Project Status</th>
                                    <th>UC Uploaded</th>
                                </tr>
                            </thead>
                            <tbody>
                                {districts.length > 0 ? (
                                    districts.map((district) => (
                                        <tr key={district.id}>
                                            <td><strong>{district.name}</strong></td>
                                            <td>₹-- Cr</td>
                                            <td>₹-- Cr (--%)</td>
                                            <td>
                                                <span className="badge badge-secondary">No Data</span>
                                            </td>
                                            <td><span className="badge badge-secondary">--</span></td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="text-center">No districts found for this state.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StateDashboardPanel;
