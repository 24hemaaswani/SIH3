import React, { useState } from 'react';
import Modal from '../../../components/Modal';
import { states } from '../../../data/mockData';

const FundAllocation = ({ formatCurrency }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [allocationData, setAllocationData] = useState({ state: '', component: [], amount: '', date: '' });
    const [fundStates, setFundStates] = useState(states);

    const handleAllocate = () => {
        // Logic to update fund allocation (mock)
        const updatedStates = fundStates.map(s => {
            if (s.name === allocationData.state) {
                return { ...s, fundAllocated: s.fundAllocated + parseInt(allocationData.amount) * 10000000 }; // Mock calculation
            }
            return s;
        });
        setFundStates(updatedStates);
        setIsModalOpen(false);
        setAllocationData({ state: '', component: [], amount: '', date: '' });
    };

    const handleComponentChange = (e) => {
        const { value, checked } = e.target;
        if (checked) {
            setAllocationData({ ...allocationData, component: [...allocationData.component, value] });
        } else {
            setAllocationData({ ...allocationData, component: allocationData.component.filter(c => c !== value) });
        }
    };

    return (
        <div className="dashboard-panel">
            <div className="section-header">
                <h2 className="section-title">State-wise Fund Allocation</h2>
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => setIsModalOpen(true)}>💰 Allocate Funds</button>
                    <button className="btn btn-outline btn-sm">📊 Generate Report</button>
                </div>
            </div>

            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr>
                            <th>State/UT</th>
                            <th>Scheme Component</th>
                            <th>Total Allocated</th>
                            <th>Amount Released</th>
                            <th>Pending Release</th>
                            <th>Utilized Amount</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {fundStates.map(state => (
                            <tr key={state.id}>
                                <td>
                                    <strong>{state.name}</strong>
                                    <br />
                                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                                        {state.code}
                                    </span>
                                </td>
                                <td>Adarsh Gram, GIA</td>
                                <td>{formatCurrency(state.fundAllocated)}</td>
                                <td>{formatCurrency(state.fundAllocated * 0.8)}</td>
                                <td>{formatCurrency(state.fundAllocated * 0.2)}</td>
                                <td>{formatCurrency(state.fundAllocated * 0.6)}</td>
                                <td>
                                    <button className="btn btn-primary btn-sm">View</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Allocate Funds"
                footer={
                    <>
                        <button className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleAllocate}>Submit</button>
                    </>
                }
            >
                <div className="form-group">
                    <label className="form-label">State</label>
                    <select
                        className="form-select"
                        value={allocationData.state}
                        onChange={(e) => setAllocationData({ ...allocationData, state: e.target.value })}
                    >
                        <option value="">Select State</option>
                        {states.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label className="form-label">Scheme Component</label>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <label><input type="checkbox" value="Adarsh Gram" onChange={handleComponentChange} /> Adarsh Gram</label>
                        <label><input type="checkbox" value="GIA" onChange={handleComponentChange} /> GIA</label>
                        <label><input type="checkbox" value="Hostel" onChange={handleComponentChange} /> Hostel</label>
                    </div>
                </div>
                <div className="form-group">
                    <label className="form-label">Amount to Allocate (in Cr)</label>
                    <input
                        type="number"
                        className="form-input"
                        value={allocationData.amount}
                        onChange={(e) => setAllocationData({ ...allocationData, amount: e.target.value })}
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">Allocation Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={allocationData.date}
                        onChange={(e) => setAllocationData({ ...allocationData, date: e.target.value })}
                    />
                </div>
            </Modal>
        </div>
    );
};

export default FundAllocation;
