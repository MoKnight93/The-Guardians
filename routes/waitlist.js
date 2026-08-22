const express = require('express');
const { body, validationResult } = require('express-validator');
const Waitlist = require('../models/Waitlist');
const rateLimiter = require('../middleware/rateLimiter');
const { sendWaitlistWelcomeEmail } = require('../utils/sendEmail');

const router = express.Router();

const validationRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),

  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^(\+?\d{1,3}[- ]?)?01[0125]\d{8}$|^\+\d{8,15}$/)
    .withMessage('Invalid phone number'),
];

router.post('/', rateLimiter, validationRules, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg,
      errors: errors.array(),
    });
  }

  const { name, email, phone } = req.body;

  try {
    const existing = await Waitlist.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'This email is already registered in the waitlist',
      });
    }

    const entry = await Waitlist.create({ name, email, phone });

    try {
      await sendWaitlistWelcomeEmail({ to: entry.email, name: entry.name });
    } catch (mailErr) {
      console.error('Failed to send welcome email:', mailErr.message);
    }

    return res.status(201).json({
      success: true,
      message: 'You have been successfully added to the waitlist',
      data: { id: entry._id, name: entry.name, email: entry.email },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        error: 'This email is already registered in the waitlist',
      });
    }
    console.error('Waitlist error:', err);
    return res.status(500).json({
      success: false,
      error: 'Something went wrong on the server, please try again later',
    });
  }
});

module.exports = router;
