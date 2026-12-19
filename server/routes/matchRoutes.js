const router = require('express').Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controllers/matchController');

const rules = [
  body('map').notEmpty().withMessage('Map is required'),
  body('agent').notEmpty().withMessage('Agent is required'),
  body('result').isIn(['Win', 'Loss', 'Draw']).withMessage('Result must be Win, Loss or Draw'),
  body('kills').isInt({ min: 0 }).withMessage('Kills must be 0 or more'),
  body('deaths').isInt({ min: 0 }).withMessage('Deaths must be 0 or more'),
  body('assists').isInt({ min: 0 }).withMessage('Assists must be 0 or more'),
  body('headshotPercent').optional().isFloat({ min: 0, max: 100 }).withMessage('Headshot % must be 0-100'),
  validate,
];

router.use(auth); // every route below needs login
router.get('/stats', c.getStats); // must come BEFORE '/:id'
router.get('/', c.getMatches);
router.get('/:id', c.getMatch);
router.post('/', rules, c.createMatch);
router.put('/:id', rules, c.updateMatch);
router.delete('/:id', c.deleteMatch);

module.exports = router;