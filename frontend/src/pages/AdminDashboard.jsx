import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStats, getApplications } from '../services/adminService';
import StatusBadge from '../components/StatusBadge';
import styles from './AdminDashboard.module.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchData();
    }, [filter]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [statsRes, appsRes] = await Promise.all([
                getStats(),
                getApplications(filter !== 'all' ? { status: filter } : {})
            ]);
            setStats(statsRes.stats);
            setApplications(appsRes.applications);
        } catch (error) {
            console.error('Error fetching admin data', error);
        } finally {
            setLoading(false);
        }
    };

    if (!stats) return <div className="loading-spinner">Loading admin dashboard...</div>;

    return (
        <div className="page-container">
            <div className={styles.header}>
                <h1 className={styles.pageTitle}>Admin Dashboard</h1>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsGrid}>
                <div className={`${styles.statCard} ${styles.blue}`}>
                    <div className={styles.statIcon}>📊</div>
                    <div>
                        <h3>Total Applications</h3>
                        <p className={styles.statNumber}>{stats.total}</p>
                    </div>
                </div>
                <div className={`${styles.statCard} ${styles.amber}`}>
                    <div className={styles.statIcon}>⏳</div>
                    <div>
                        <h3>Pending Review</h3>
                        <p className={styles.statNumber}>{stats.pending}</p>
                    </div>
                </div>
                <div className={`${styles.statCard} ${styles.green}`}>
                    <div className={styles.statIcon}>✅</div>
                    <div>
                        <h3>Approved Seats</h3>
                        <p className={styles.statNumber}>{stats.approved}</p>
                    </div>
                </div>
                <div className={`${styles.statCard} ${styles.red}`}>
                    <div className={styles.statIcon}>❌</div>
                    <div>
                        <h3>Rejected</h3>
                        <p className={styles.statNumber}>{stats.rejected}</p>
                    </div>
                </div>
            </div>

            <div className={styles.seatWidget}>
                <h3>Overall Seat Occupancy</h3>
                <div className={styles.progressBar}>
                    <div
                        className={styles.progressFill}
                        style={{
                            width: `${((stats.seats_total - stats.seats_available) / stats.seats_total) * 100}%`
                        }}
                    ></div>
                </div>
                <p className={styles.seatMeta}>
                    {stats.seats_total - stats.seats_available} seats filled out of {stats.seats_total} total capacity
                </p>
            </div>

            {/* Applications Table */}
            <div className="card">
                <div className={styles.tableHeader}>
                    <h2>Recent Applications</h2>
                    <select
                        className="form-control"
                        style={{ width: 'auto', minWidth: '150px' }}
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="waitlisted">Waitlisted</option>
                    </select>
                </div>

                {loading ? (
                    <div className={styles.tableLoading}>Refreshing data...</div>
                ) : (
                    <div className={styles.tableResponsive}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Student Name</th>
                                    <th>Applied Branch</th>
                                    <th>12th %</th>
                                    <th>Entrance Score</th>
                                    <th>Status</th>
                                    <th>Applied Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {applications.length > 0 ? applications.map(app => (
                                    <tr key={app.id}>
                                        <td className={styles.tdId}>APP-{app.id.toString().padStart(4, '0')}</td>
                                        <td className={styles.tdName}>{app.student_name}</td>
                                        <td>{app.branch_name}</td>
                                        <td>{app.twelfth_marks}%</td>
                                        <td>{app.entrance_score}</td>
                                        <td><StatusBadge status={app.status} /></td>
                                        <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                                        <td>
                                            <Link to={`/admin/application/${app.id}`} className={styles.viewLink}>
                                                View Details
                                            </Link>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="8" className={styles.emptyState}>
                                            No applications found matching the selected filter.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
