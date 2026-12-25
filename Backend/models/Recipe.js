const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
    name: {type: String, required: true, trim: true},
    emoji: {type: String},
    time: {type: Number, required: true},
    veg: {type: Boolean, default: true},
    ingredients: {type: [String], required: true},
    steps: {type: [String], required: true}
});

module.exports = mongoose.model('Recipe',recipeSchema);