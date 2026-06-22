const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/register',
  [
    body('username').trim().isLength({ min: 3 }).withMessage('שם משתמש לפחות 3 תווים'),
    body('password').isLength({ min: 6 }).withMessage('סיסמה לפחות 6 תווים'),
    body('displayName').trim().notEmpty().withMessage('שם תצוגה חובה'),
    body('email').isEmail().withMessage('אימייל לא תקין'),
  ],
  authController.register
);

router.post(
  '/login',
  [
    body('username').trim().notEmpty(),
    body('password').notEmpty(),
  ],
  authController.login
);

router.get('/me', auth, authController.me);

module.exports = router;
