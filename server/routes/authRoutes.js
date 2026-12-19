const router = require('express').Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { register, login, me } = require('../controllers/authController');

const emailRule = body('email').trim().toLowerCase().isEmail().withMessage('Enter a valid email');

router.post('/register', [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters'),
  emailRule,
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validate,
], register);

router.post('/login', [
  emailRule,
  body('password').notEmpty().withMessage('Password is required'),
  validate,
], login);

router.get('/me', auth, me);

module.exports = router;