const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/', (req, res) => res.send('ValoVault API running'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/lineups', require('./routes/lineupRoutes'));
app.use('/api/matches', require('./routes/matchRoutes'));

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use(errorHandler);

module.exports = app;