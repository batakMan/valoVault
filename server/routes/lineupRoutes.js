const router = require('express').Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controllers/lineupController');

const rules = [
  body('title').trim().notEmpty().withMessage('Title is required')
    .isLength({ max: 100 }).withMessage('Title max 100 characters'),
  body('map').notEmpty().withMessage('Map is required'),
  body('agent').notEmpty().withMessage('Agent is required'),
  body('ability').trim().notEmpty().withMessage('Ability is required'),
  body('side').isIn(['Attack', 'Defense']).withMessage('Side must be Attack or Defense'),
  body('site').isIn(['A', 'B', 'C', 'Mid']).withMessage('Site must be A, B, C or Mid'),
  body('mediaUrl').optional({ checkFalsy: true }).isURL().withMessage('Media link must be a valid URL'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description max 500 characters'),
  validate,
];

router.get('/', c.getLineups);           // public
router.get('/:id', c.getLineup);         // public
router.post('/', auth, rules, c.createLineup);
router.put('/:id', auth, rules, c.updateLineup);
router.delete('/:id', auth, c.deleteLineup);
router.post('/:id/favorite', auth, c.toggleFavorite);

module.exports = router;