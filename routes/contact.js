const express = require('express');
const { body, validationResult } = require('express-validator');
const Contact = require('../models/Contact');
const rateLimiter = require('../middleware/rateLimiter');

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

  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 2, max: 150 })
    .withMessage('Subject must be between 2 and 150 characters'),

  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 5, max: 3000 })
    .withMessage('Message must be between 5 and 3000 characters'),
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

  const { name, email, subject, message } = req.body;

  try {
    const entry = await Contact.create({ name, email, subject, message });

    return res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully, we will get back to you soon',
      data: { id: entry._id },
    });
  } catch (err) {
    console.error('Contact error:', err);
    return res.status(500).json({
      success: false,
      error: 'Something went wrong on the server, please try again later',
    });
  }
});

module.exports = router;
