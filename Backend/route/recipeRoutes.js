const router = require('express').Router();
const ctrl = require('../controller/recipeController');
const { validateMatch, validateId } = require('../validation/recipeValidation');

router.get('/', ctrl.getAllRecipes);
router.get('/ingredients', ctrl.getIngredients);
router.post('/match', validateMatch, ctrl.matchRecipes);
router.get('/:id', validateId, ctrl.getRecipe);

module.exports = router;