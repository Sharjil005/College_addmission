import { Link } from 'react-router-dom';
import styles from './Home.module.css';
import { useAuth } from '../context/AuthContext';

const Home = () => {
    const { isAuthenticated, user } = useAuth();

    return (
        <div className={styles.heroSection}>
            <div className={styles.content}>
                <h1 className={styles.title}>Shape Your Future with EduGate</h1>
                <p className={styles.subtitle}>
                    A seamless, transparent, and fair engineering college admission process.
                    Discover your branch, apply with ease, and track your admission status in real-time.
                </p>
                <div className={styles.actions}>
                    {isAuthenticated ? (
                        <Link
                            to={user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
                            className="btn btn-primary"
                        >
                            Go to Dashboard
                        </Link>
                    ) : (
                        <>
                            <Link to="/register" className="btn btn-primary">Start Application</Link>
                            <Link to="/login" className="btn btn-secondary">Student Login</Link>
                        </>
                    )}
                </div>
            </div>
            <div className={styles.features}>
                <div className={styles.featureCard}>
                    <div className={styles.icon}>🎓</div>
                    <h3>Top Engineering Branches</h3>
                    <p>Choose from CS, Mechanical, Civil, IT and more with real-time seat tracking.</p>
                </div>
                <div className={styles.featureCard}>
                    <div className={styles.icon}>⚡</div>
                    <h3>Fast Process</h3>
                    <p>Streamlined 4-step application form with instant feedback and waitlist management.</p>
                </div>
                <div className={styles.featureCard}>
                    <div className={styles.icon}>🛡️</div>
                    <h3>Fair Allocation</h3>
                    <p>Merit based admission processing with secure transaction handling.</p>
                </div>
            </div>
        </div>
    );
};

export default Home;
