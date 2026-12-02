const express = require('express');
const { body } = require('express-validator');
const skillController = require('../controllers/skillController');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.get('/', skillController.getSkills);
router.get('/search', skillController.searchSkills);
router.get('/categories', skillController.getCategories);
router.post(
  '/',
  protect,
  [
    body('name').trim().notEmpty().withMessage('Skill name is required.'),
    body('category').trim().notEmpty().withMessage('Category is required.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
  ],
  validate,
  skillController.createSkill
);
router.delete('/:id', protect, authorize('admin'), skillController.deleteSkill);

module.exports = router;
