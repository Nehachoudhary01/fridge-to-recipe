const Recipe = require('../models/Recipe');

exports.getAllRecipes = async (req, res, next) => {
  try {
    res.json(await Recipe.find().lean());
  } catch (err) { next(err); }
};

exports.getIngredients = async (req, res, next) => {
  try {
    const list = await Recipe.distinct('ingredients');
    res.json(list.sort());
  } catch (err) { next(err); }
};

exports.getRecipe = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id).lean();
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
    res.json(recipe);
  } catch (err) { next(err); }
};

// match % = ingredients you have / ingredients the recipe needs * 100
exports.matchRecipes = async (req, res, next) => {
  try {
    const have = req.body.ingredients.map(i => i.toLowerCase().trim());
    const recipes = await Recipe.find().lean();

    const results = recipes
      .map(r => {
        const got = r.ingredients.filter(i => have.includes(i));
        const missing = r.ingredients.filter(i => !have.includes(i));
        return {
          ...r,
          have: got,
          missing,
          matchPercent: Math.round((got.length / r.ingredients.length) * 100)
        };
      })
      .filter(r => r.have.length > 0)
      .sort((a, b) => b.matchPercent - a.matchPercent || a.missing.length - b.missing.length || a.time - b.time);

    res.json(results);
  } catch (err) { next(err); }
};