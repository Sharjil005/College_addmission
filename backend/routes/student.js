const express = require('express');
const { getProfile, updateProfile, getBranches, submitApplication, getApplication } = require('../controllers/studentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { applicationValidator, profileValidator } = require('../validators/applicationValidator');

const router = express.Router();

router.use(authMiddleware);
router.use(roleMiddleware(['student']));

router.get('/profile', getProfile);
router.post('/profile', profileValidator, updateProfile);
router.get('/branches', getBranches);
router.post('/apply', applicationValidator, submitApplication);
router.get('/application', getApplication);

module.exports = router;
