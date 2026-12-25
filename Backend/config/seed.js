require('dotenv').config();
const connectDB = require('./db');
const Recipe = require('../models/Recipe');
const recipes = require('./recipes.json');

(async () => {
    try {
        await connectDB();
        await Recipe.deleteMany();
        await Recipe.insertMany(recipes);
        console.log(`Added ${recipes.length} recipes`);
    }catch (err) {
        console.log('Seed failed:', err.message)
    }finally{
        process.exit();
    }
})();