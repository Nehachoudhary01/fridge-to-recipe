const express = require('express');
const cors = require('cors');
const recipeRoutes = require('./route/recipeRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/recipes', recipeRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;