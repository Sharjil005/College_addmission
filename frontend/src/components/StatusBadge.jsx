import styles from './StatusBadge.module.css';

const StatusBadge = ({ status }) => {
    const getStatusClass = () => {
        switch (status?.toLowerCase()) {
            case 'approved': return styles.approved;
            case 'rejected': return styles.rejected;
            case 'waitlisted': return styles.waitlisted;
            case 'pending':
            default: return styles.pending;
        }
    };

    return (
        <span className={`${styles.badge} ${getStatusClass()}`}>
            {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Pending'}
        </span>
    );
};

export default StatusBadge;
