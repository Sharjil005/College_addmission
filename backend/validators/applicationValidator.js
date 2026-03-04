const { body, validationResult } = require('express-validator');

const applicationValidator = [
    body('branch_id').isInt().withMessage('Valid branch ID is required'),
    body('twelfth_marks').isFloat({ min: 0, max: 100 }).withMessage('12th marks must be between 0 and 100'),
    body('entrance_score').isFloat({ min: 0, max: 100 }).withMessage('Entrance score must be between 0 and 100'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }
        next();
    }
];

const profileValidator = [
    body('dob').isDate().withMessage('Valid Date of Birth is required'),
    body('phone').isLength({ min: 10, max: 15 }).withMessage('Valid phone number is required'),
    body('category').isIn(['General', 'OBC', 'SC', 'ST']).withMessage('Valid category is required'),
    body('address').notEmpty().withMessage('Address is required'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }
        next();
    }
];

module.exports = { applicationValidator, profileValidator };
