import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getApplicationDetail, updateApplicationStatus } from '../services/adminService';
import StatusBadge from '../components/StatusBadge';
import styles from './ApplicationDetail.module.css';

const ApplicationDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [app, setApp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDetail();
    }, [id]);

    const fetchDetail = async () => {
        try {
            setLoading(true);
            const res = await getApplicationDetail(id);
            setApp(res.application);
        } catch (err) {
            setError('Failed to load application details.');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (newStatus) => {
        if (!window.confirm(`Are you sure you want to mark this application as ${newStatus}?`)) return;

        try {
            setProcessing(true);
            const res = await updateApplicationStatus(id, newStatus);
            if (res.success) {
                // Refresh detail
                await fetchDetail();
            } else {
                alert(res.message);
                await fetchDetail(); // Refresh anyway to get waitlist status
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update status.');
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div className="loading-spinner">Loading details...</div>;
    if (error) return <div className="page-container"><div className="card" style={{ color: 'red' }}>{error}</div></div>;
    if (!app) return null;

    return (
        <div className="page-container" style={{ maxWidth: '900px' }}>
            <button
                onClick={() => navigate('/admin/dashboard')}
                className={styles.backBtn}
            >
                &larr; Back to Dashboard
            </button>

            <div className="card">
                <div className={styles.header}>
                    <div>
                        <h1 className={styles.name}>{app.student_name}</h1>
                        <p className={styles.appId}>Application ID: APP-{app.id.toString().padStart(4, '0')}</p>
                    </div>
                    <div className={styles.statusBox}>
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-light)', marginRight: '1rem' }}>Current Status:</span>
                        <StatusBadge status={app.status} />
                    </div>
                </div>

                <div className={styles.grid}>
                    <div className={styles.section}>
                        <h3>Applicant Details</h3>
                        <div className={styles.detailsList}>
                            <div className={styles.detailRow}>
                                <span>Email:</span>
                                <strong>{app.email}</strong>
                            </div>
                            <div className={styles.detailRow}>
                                <span>Phone:</span>
                                <strong>{app.phone}</strong>
                            </div>
                            <div className={styles.detailRow}>
                                <span>DOB:</span>
                                <strong>{new Date(app.dob).toLocaleDateString()}</strong>
                            </div>
                            <div className={styles.detailRow}>
                                <span>Category:</span>
                                <strong>{app.category}</strong>
                            </div>
                            <div className={styles.detailRow}>
                                <span>Address:</span>
                                <strong>{app.address}</strong>
                            </div>
                        </div>
                    </div>

                    <div className={styles.section}>
                        <h3>Academic Details</h3>
                        <div className={styles.detailsList}>
                            <div className={styles.detailRow}>
                                <span>12th Percentage:</span>
                                <strong>{app.twelfth_marks}%</strong>
                            </div>
                            <div className={styles.detailRow}>
                                <span>Entrance Score:</span>
                                <strong>{app.entrance_score}</strong>
                            </div>
                        </div>

                        <h3 style={{ marginTop: '2rem' }}>Admission Request</h3>
                        <div className={styles.detailsList}>
                            <div className={styles.detailRow}>
                                <span>Requested Branch:</span>
                                <strong style={{ color: 'var(--primary-navy)' }}>{app.branch_name}</strong>
                            </div>
                            <div className={styles.detailRow}>
                                <span>Available Seats:</span>
                                <strong>{app.available_seats} remaining</strong>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.actionsBox}>
                    <h3>Administrative Actions</h3>
                    <p className={styles.actionHint}>
                        Approving this application will automatically decrement the available seats for `{app.branch_name}`.
                        If no seats are available, the application will be waitlisted.
                    </p>

                    <div className={styles.actionButtons}>
                        {app.status !== 'approved' && (
                            <button
                                className="btn btn-primary"
                                style={{ backgroundColor: '#10b981' }}
                                onClick={() => handleStatusUpdate('approved')}
                                disabled={processing}
                            >
                                Approve Application
                            </button>
                        )}

                        {app.status !== 'rejected' && (
                            <button
                                className="btn btn-primary"
                                style={{ backgroundColor: '#ef4444' }}
                                onClick={() => handleStatusUpdate('rejected')}
                                disabled={processing}
                            >
                                Reject Application
                            </button>
                        )}

                        {app.status !== 'pending' && (
                            <button
                                className="btn"
                                style={{ backgroundColor: '#e2e8f0', color: '#475569' }}
                                onClick={() => handleStatusUpdate('pending')}
                                disabled={processing}
                            >
                                Reset to Pending
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApplicationDetail;
