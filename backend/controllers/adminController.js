const db = require('../config/db');
const { allocateSeat } = require('../services/admissionService');

const getApplications = async (req, res) => {
    const { status, branch_id } = req.query;
    try {
        let query = `
      SELECT a.id, a.status, a.twelfth_marks, a.entrance_score, a.applied_at,
             u.name as student_name, u.email, b.name as branch_name
      FROM applications a
      JOIN users u ON a.student_id = u.id
      JOIN branches b ON a.branch_id = b.id
      WHERE 1=1
    `;
        const params = [];

        if (status) {
            query += ' AND a.status = ?';
            params.push(status);
        }
        if (branch_id) {
            query += ' AND a.branch_id = ?';
            params.push(branch_id);
        }

        query += ' ORDER BY a.applied_at DESC';

        const [applications] = await db.execute(query, params);
        res.json({ success: true, applications });
    } catch (error) {
        console.error('Get applications error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getApplicationDetail = async (req, res) => {
    const { id } = req.params;
    try {
        const [applications] = await db.execute(
            `SELECT a.*, u.name as student_name, u.email, 
              s.dob, s.phone, s.category, s.address,
              b.name as branch_name, b.available_seats
       FROM applications a
       JOIN users u ON a.student_id = u.id
       LEFT JOIN students s ON u.id = s.user_id
       JOIN branches b ON a.branch_id = b.id
       WHERE a.id = ?`,
            [id]
        );

        if (applications.length === 0) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        res.json({ success: true, application: applications[0] });
    } catch (error) {
        console.error('Get application error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const updateApplicationStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected', 'waitlisted', 'pending'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    try {
        const result = await allocateSeat(id, status);
        res.json(result); // success boolean and message returned by allocateSeat
    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
};

const getStats = async (req, res) => {
    try {
        const [totalApps] = await db.execute('SELECT COUNT(*) as count FROM applications');
        const [pendingApps] = await db.execute('SELECT COUNT(*) as count FROM applications WHERE status = "pending"');
        const [approvedApps] = await db.execute('SELECT COUNT(*) as count FROM applications WHERE status = "approved"');
        const [rejectedApps] = await db.execute('SELECT COUNT(*) as count FROM applications WHERE status = "rejected"');
        const [branches] = await db.execute('SELECT SUM(total_seats) as total, SUM(available_seats) as available FROM branches');

        res.json({
            success: true,
            stats: {
                total: totalApps[0].count,
                pending: pendingApps[0].count,
                approved: approvedApps[0].count,
                rejected: rejectedApps[0].count,
                seats_total: branches[0].total || 0,
                seats_available: branches[0].available || 0
            }
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = {
    getApplications, getApplicationDetail, updateApplicationStatus, getStats
};
