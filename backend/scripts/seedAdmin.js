require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('../config/db');

const seedAdmin = async () => {
    try {
        const hashedPassword = await bcrypt.hash('Admin@123', 10);
        const email = 'admin@college.edu';
        const name = 'Admin User';

        await db.execute(
            `INSERT INTO users (name, email, password, role) 
       VALUES (?, ?, ?, 'admin') 
       ON DUPLICATE KEY UPDATE password = ?, name = ?`,
            [name, email, hashedPassword, hashedPassword, name]
        );

        console.log('✅ Admin user seeded successfully. Login: admin@college.edu / Admin@123');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding admin:', error);
        process.exit(1);
    }
};

seedAdmin();
