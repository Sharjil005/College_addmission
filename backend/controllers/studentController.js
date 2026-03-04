const db = require('../config/db');

const getProfile = async (req, res) => {
    try {
        const [profiles] = await db.execute(
            `SELECT u.name, u.email, s.dob, s.phone, s.category, s.address 
       FROM users u LEFT JOIN students s ON u.id = s.user_id 
       WHERE u.id = ?`,
            [req.user.id]
        );

        if (profiles.length === 0) {
            return res.status(404).json({ success: false, message: 'Profile not found' });
        }

        res.json({ success: true, profile: profiles[0] });
    } catch (error) {
        console.error('Get profile error', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const updateProfile = async (req, res) => {
    const { dob, phone, category, address } = req.body;
    try {
        await db.execute(
            `UPDATE students SET dob = ?, phone = ?, category = ?, address = ? WHERE user_id = ?`,
            [dob, phone, category, address, req.user.id]
        );

        res.json({ success: true, message: 'Profile updated successfully' });
    } catch (error) {
        console.error('Update profile error', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getBranches = async (req, res) => {
    try {
        const [branches] = await db.execute('SELECT * FROM branches');
        res.json({ success: true, branches });
    } catch (error) {
        console.error('Get branches error', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const submitApplication = async (req, res) => {
    const { branch_id, twelfth_marks, entrance_score } = req.body;
    try {
        // Check if application exists
        const [existing] = await db.execute('SELECT id FROM applications WHERE student_id = ?', [req.user.id]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'You have already submitted an application' });
        }

        await db.execute(
            `INSERT INTO applications (student_id, branch_id, twelfth_marks, entrance_score, status) 
       VALUES (?, ?, ?, ?, 'pending')`,
            [req.user.id, branch_id, twelfth_marks, entrance_score]
        );

        res.status(201).json({ success: true, message: 'Application submitted successfully' });
    } catch (error) {
        console.error('Submit application error', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getApplication = async (req, res) => {
    try {
        const [applications] = await db.execute(
            `SELECT a.*, b.name as branch_name 
       FROM applications a 
       JOIN branches b ON a.branch_id = b.id 
       WHERE a.student_id = ?`,
            [req.user.id]
        );

        res.json({ success: true, application: applications.length > 0 ? applications[0] : null });
    } catch (error) {
        console.error('Get application error', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = {
    getProfile, updateProfile, getBranches, submitApplication, getApplication
};
