import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProfile, getApplication, getBranches } from '../services/studentService';
import StatusBadge from '../components/StatusBadge';
import styles from './StudentDashboard.module.css';

const StudentDashboard = () => {
    const [profile, setProfile] = useState(null);
    const [application, setApplication] = useState(null);
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [profRes, appRes, branchRes] = await Promise.all([
                    getProfile(),
                    getApplication(),
                    getBranches()
                ]);

                setProfile(profRes.profile);
                setApplication(appRes.application);
                setBranches(branchRes.branches);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) return <div className="loading-spinner">Loading dashboard...</div>;

    return (
        <div className="page-container">
            <div className={styles.header}>
                <h1 className={styles.welcome}>Welcome back, {profile?.name}</h1>
                <p className={styles.date}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            <div className={styles.grid}>
                {/* Application Status Card */}
                <div className="card">
                    <h2 className={styles.cardTitle}>Admission Status</h2>

                    {application ? (
                        <div className={styles.applicationStatus}>
                            <div className={styles.statusRow}>
                                <span className={styles.label}>Application ID:</span>
                                <span className={styles.value}>APP-{application.id.toString().padStart(4, '0')}</span>
                            </div>
                            <div className={styles.statusRow}>
                                <span className={styles.label}>Applied Branch:</span>
                                <span className={styles.value}>{application.branch_name}</span>
                            </div>
                            <div className={styles.statusRow}>
                                <span className={styles.label}>Status:</span>
                                <StatusBadge status={application.status} />
                            </div>
                            <div className={styles.statusRow}>
                                <span className={styles.label}>Submitted On:</span>
                                <span className={styles.value}>{new Date(application.applied_at).toLocaleDateString()}</span>
                            </div>

                            {application.status === 'approved' && (
                                <div className={styles.offerLetter}>
                                    <h3>🎉 Congratulations!</h3>
                                    <p>You have been offered a seat in {application.branch_name}. Please check your registered email for further enrollment instructions.</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className={styles.noApplication}>
                            <div className={styles.icon}>📝</div>
                            <h3>No Application Found</h3>
                            <p>You haven't submitted your admission application yet.</p>
                            <Link to="/student/apply" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                                Apply Now
                            </Link>
                        </div>
                    )}
                </div>

                {/* Branch Availability Card */}
                <div className="card">
                    <h2 className={styles.cardTitle}>Real-time Seat Availability</h2>
                    <div className={styles.branchList}>
                        {branches.map(branch => {
                            const fillPercentage = ((branch.total_seats - branch.available_seats) / branch.total_seats) * 100;
                            let barColor = '#10b981'; // green
                            if (fillPercentage > 80) barColor = '#ef4444'; // red
                            else if (fillPercentage > 50) barColor = '#f59e0b'; // amber

                            return (
                                <div key={branch.id} className={styles.branchItem}>
                                    <div className={styles.branchHeader}>
                                        <span className={styles.branchName}>{branch.name}</span>
                                        <span className={styles.seatCount}>{branch.available_seats} / {branch.total_seats} seats</span>
                                    </div>
                                    <div className={styles.progressBar}>
                                        <div
                                            className={styles.progressFill}
                                            style={{ width: `${fillPercentage}%`, backgroundColor: barColor }}
                                        ></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Profile Card */}
                <div className={`card ${styles.profileCard}`}>
                    <h2 className={styles.cardTitle}>Your Profile</h2>
                    <div className={styles.profileDetails}>
                        <div className={styles.profileGroup}>
                            <label>Full Name</label>
                            <p>{profile?.name}</p>
                        </div>
                        <div className={styles.profileGroup}>
                            <label>Email ID</label>
                            <p>{profile?.email}</p>
                        </div>
                        {profile?.phone ? (
                            <>
                                <div className={styles.profileGroup}>
                                    <label>Phone Number</label>
                                    <p>{profile?.phone}</p>
                                </div>
                                <div className={styles.profileGroup}>
                                    <label>Category</label>
                                    <p>{profile?.category}</p>
                                </div>
                            </>
                        ) : (
                            <div className={styles.incompleteProfile}>
                                <p>Profile incomplete.</p>
                                {!application && <p>You will complete your profile during the application process.</p>}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
