import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Navbar.module.css';

const Navbar = () => {
    const { isAuthenticated, user, logout } = useAuth();

    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <Link to="/" className={styles.brand}>🎓 EduGate</Link>
                <div className={styles.links}>
                    {isAuthenticated ? (
                        <>
                            <span className={styles.welcome}>Welcome, {user?.name}</span>
                            {user?.role === 'admin' ? (
                                <Link to="/admin/dashboard" className={styles.navLink}>Dashboard</Link>
                            ) : (
                                <Link to="/student/dashboard" className={styles.navLink}>Dashboard</Link>
                            )}
                            <button onClick={logout} className={styles.logoutBtn}>Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className={styles.navLink}>Login</Link>
                            <Link to="/register" className={styles.btnPrimary}>Register</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
