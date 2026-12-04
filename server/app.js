if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const cocRoutes = require('./routes/coc');
const aiRoutes = require('./routes/ai');
const comboRoutes = require('./routes/combos');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({ message: 'Clash of Tactics API' });
});

app.use(authRoutes);
app.use('/coc', cocRoutes);
app.use('/ai', aiRoutes);
app.use('/combos', comboRoutes);
app.use(errorHandler);

module.exports = { app };
