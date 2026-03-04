const db = require('../config/db');

const allocateSeat = async (applicationId, status) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // Get current application and branch
        const [applications] = await connection.execute(
            'SELECT a.*, b.available_seats FROM applications a JOIN branches b ON a.branch_id = b.id WHERE a.id = ? FOR UPDATE',
            [applicationId]
        );

        if (applications.length === 0) {
            throw new Error('Application not found');
        }

        const application = applications[0];

        // Status logic
        if (status === 'approved') {
            if (application.status === 'approved') {
                // Already approved, do nothing
                await connection.commit();
                return { success: true, message: 'Already approved' };
            }

            if (application.available_seats > 0) {
                // Seat available, approve and decrement
                await connection.execute('UPDATE branches SET available_seats = available_seats - 1 WHERE id = ?', [application.branch_id]);
                await connection.execute('UPDATE applications SET status = "approved" WHERE id = ?', [applicationId]);
            } else {
                // No seats, waitlist
                await connection.execute('UPDATE applications SET status = "waitlisted" WHERE id = ?', [applicationId]);
                await connection.commit();
                return { success: false, message: 'No seats available. Application waitlisted instead.' };
            }
        } else if (status === 'rejected') {
            if (application.status === 'approved') {
                // Was approved, free up seat
                await connection.execute('UPDATE branches SET available_seats = available_seats + 1 WHERE id = ?', [application.branch_id]);
            }
            await connection.execute('UPDATE applications SET status = "rejected" WHERE id = ?', [applicationId]);
        } else {
            // Any other status update, just update table
            await connection.execute('UPDATE applications SET status = ? WHERE id = ?', [status, applicationId]);
        }

        await connection.commit();
        return { success: true, message: `Application status updated to ${status}` };

    } catch (error) {
        await connection.rollback();
        console.error('Seat allocation error:', error);
        throw error;
    } finally {
        connection.release();
    }
};

module.exports = { allocateSeat };
