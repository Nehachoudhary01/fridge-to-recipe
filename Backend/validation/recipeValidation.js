const mongoose = require('mongoose');

exports.validateMatch = (req, res, next) => {
  const list = req.body && req.body.ingredients;
  if (!Array.isArray(list)) {
    return res.status(400).json({ message: 'ingredients must be an array of names' });
  }
  if (list.length > 60) {
    return res.status(400).json({ message: 'Too many ingredients (max 60)' });
  }
  if (!list.every(i => typeof i === 'string' && i.trim() && i.length <= 40)) {
    return res.status(400).json({ message: 'Each ingredient must be a short, non-empty text' });
  }
  next();
};

exports.validateId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid recipe id' });
  }
  next();
};